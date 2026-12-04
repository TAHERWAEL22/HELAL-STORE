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
    const customerName = formData.get('customer_name') as string;
    const customerEmail = formData.get('customer_email') as string;
    const customerPhone = formData.get('customer_phone') as string;
    const itemsJson = formData.get('items') as string;
    const totalPrice = parseFloat(formData.get('total_price') as string);
    const paymentMethod = formData.get('payment_method') as string;
    const notes = formData.get('notes') as string;

    // Validate required fields
    if (!customerName || !customerEmail || !itemsJson || !totalPrice || !paymentMethod) {
      return {
        success: false,
        error: 'Missing required fields'
      };
    }

    // Parse items
    let items;
    try {
      items = JSON.parse(itemsJson);
    } catch (e) {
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

    // Insert order
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim().toLowerCase(),
        customer_phone: customerPhone?.trim() || null,
        items,
        total_price: totalPrice,
        payment_method: paymentMethod,
        status: 'Pending',
        notes: notes?.trim() || null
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

    // Update product stock
    for (const item of items) {
      const { error: stockError } = await supabase
        .from('products')
        .update({
          current_stock: supabase.raw(`current_stock - ${item.quantity}`),
          quantity: supabase.raw(`quantity - ${item.quantity}`),
          last_updated: new Date().toISOString()
        })
        .eq('id', item.id);

      if (stockError) {
        console.error('Stock update error:', stockError);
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
