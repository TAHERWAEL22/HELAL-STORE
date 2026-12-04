'use server';

import { supabase as supabaseAnon } from '@/utils/supabase/client';
import { supabaseAdmin as supabase } from '@/utils/supabase/admin';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth';

// ============================================
// ORDER MANAGEMENT SERVER ACTIONS
// ============================================

/**
 * Place a new order (public action for checkout)
 */
export async function placeOrder(formData: FormData) {
  try {
    const customerName = ((formData.get('customer_name') as string) || '').trim();
    const customerEmail = ((formData.get('customer_email') as string) || '').trim().toLowerCase();
    const customerPhone = ((formData.get('customer_phone') as string) || '').trim();
    const itemsJson = formData.get('items') as string;
    // NOTE: the client-sent total_price is ignored; the server recomputes it
    // from the products table so it cannot be tampered with.
    const paymentMethod = ((formData.get('payment_method') as string) || '').trim();
    const notes = ((formData.get('notes') as string) || '').trim();

    // Validate required fields
    if (!customerName || !customerEmail || !itemsJson || !paymentMethod) {
      return {
        success: false,
        error: 'Missing required fields'
      };
    }

    // Basic format / length validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return { success: false, error: 'Invalid email address' };
    }
    if (customerName.length > 200 || customerPhone.length > 40 || notes.length > 2000) {
      return { success: false, error: 'One or more fields are too long' };
    }

    // Parse items
    let items: Array<{ id: string; quantity: number }>;
    try {
      items = JSON.parse(itemsJson);
    } catch {
      return {
        success: false,
        error: 'Invalid items format'
      };
    }

    // Validate items array
    if (!Array.isArray(items) || items.length === 0) {
      return {
        success: false,
        error: 'Cart is empty'
      };
    }
    if (items.length > 50) {
      return { success: false, error: 'Too many items in one order' };
    }
    for (const it of items) {
      if (!it || typeof it.id !== 'string' ||
          !Number.isInteger(it.quantity) || it.quantity < 1 || it.quantity > 999) {
        return { success: false, error: 'Invalid item quantity' };
      }
    }

    // Price every item from the database; never trust client prices.
    const ids = Array.from(new Set(items.map((i) => i.id)));
    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('id, name, price, current_stock, image_url')
      .in('id', ids);

    if (prodError) {
      console.error('Product lookup error:', prodError);
      return { success: false, error: 'Failed to validate cart items' };
    }

    const byId = new Map((products || []).map((pr) => [pr.id, pr] as const));
    let serverTotal = 0;
    const orderItems: Array<{ id: string; name: string; price: number; quantity: number; image_url: string | null }> = [];

    for (const it of items) {
      const product = byId.get(it.id);
      if (!product) {
        return { success: false, error: 'A product in your cart is no longer available' };
      }
      const stock = typeof product.current_stock === 'number' ? product.current_stock : null;
      if (stock !== null && stock < it.quantity) {
        return { success: false, error: `Not enough stock for ${product.name}` };
      }
      serverTotal += Number(product.price) * it.quantity;
      orderItems.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: it.quantity,
        image_url: product.image_url ?? null
      });
    }
    serverTotal = Math.round(serverTotal * 100) / 100;

    // Insert order with the server-computed items and total
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone || null,
        items: orderItems,
        total_price: serverTotal,
        payment_method: paymentMethod,
        status: 'Pending',
        notes: notes || null
      })
      .select()
      .single();

    if (error) {
      console.error('Order creation error:', error);
      return {
        success: false,
        error: 'Failed to create order: ' + error.message
      };
    }

    // Decrement product stock (read-then-write; an atomic RPC would be better at scale)
    for (const it of items) {
      const product = byId.get(it.id);
      if (product && typeof product.current_stock === 'number') {
        const newStock = product.current_stock - it.quantity;
        const { error: stockError } = await supabase
          .from('products')
          .update({
            current_stock: newStock,
            quantity: newStock,
            last_updated: new Date().toISOString()
          })
          .eq('id', it.id);

        if (stockError) {
          console.error('Stock update error:', stockError);
        }
      }
    }

    revalidatePath('/');
    revalidatePath('/products');

    return {
      success: true,
      order: data,
      message: `Order ${data.order_number} placed successfully!`
    };

  } catch (error: any) {
    console.error('Place order error:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
}

/**
 * Update order status (admin only)
 */
export async function updateOrderStatus(orderId: string, newStatus: string) {
  try {
    // Check admin authentication
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        error: 'Unauthorized: Admin authentication required'
      };
    }

    // Validate status
    const validStatuses = ['Pending', 'Preparing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(newStatus)) {
      return {
        success: false,
        error: 'Invalid status'
      };
    }

    // Update order
    const { data, error } = await supabase
      .from('orders')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      console.error('Order status update error:', error);
      return {
        success: false,
        error: 'Failed to update order status: ' + error.message
      };
    }

    console.log(`✅ Order ${data.order_number} status updated to: ${newStatus}`);

    return {
      success: true,
      order: data,
      message: `Order status updated to ${newStatus}`
    };

  } catch (error: any) {
    console.error('Update order status error:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
}

/**
 * Get all orders (admin only)
 */
export async function getAllOrders() {
  try {
    // Check admin authentication
    const session = await getSession();
    if (!session) {
      throw new Error('Unauthorized: Admin authentication required');
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get orders error:', error);
      throw new Error('Failed to fetch orders: ' + error.message);
    }

    return data || [];

  } catch (error: any) {
    console.error('Get all orders error:', error);
    throw error;
  }
}

/**
 * Get customer orders by email
 */
export async function getCustomerOrders(email: string) {
  try {
    const { data, error } = await supabaseAnon
      .from('orders')
      .select('*')
      .eq('customer_email', email.toLowerCase())
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get customer orders error:', error);
      throw new Error('Failed to fetch orders: ' + error.message);
    }

    return data || [];

  } catch (error: any) {
    console.error('Get customer orders error:', error);
    throw error;
  }
}

/**
 * Delete order (admin only)
 */
export async function deleteOrder(orderId: string) {
  try {
    // Check admin authentication
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        error: 'Unauthorized: Admin authentication required'
      };
    }

    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (error) {
      console.error('Delete order error:', error);
      return {
        success: false,
        error: 'Failed to delete order: ' + error.message
      };
    }

    console.log(`✅ Order ${orderId} deleted`);

    return {
      success: true,
      message: 'Order deleted successfully'
    };

  } catch (error: any) {
    console.error('Delete order error:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
}
