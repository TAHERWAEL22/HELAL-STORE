'use server';

import { supabaseAdmin as supabase } from '@/utils/supabase/admin';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

// Ensure user is authenticated
async function checkAuth() {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function addProduct(formData: FormData) {
  await checkAuth();

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const category = formData.get('category') as string;
  const initial_stock = parseInt(formData.get('initial_stock') as string) || 0;
  const image = formData.get('image') as File;

  let image_url = '';

  if (image && image.size > 0) {
    const fileName = `${Date.now()}-${image.name}`;
    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(fileName, image);

    if (error) throw new Error('Image upload failed: ' + error.message);
    
    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);
      
    image_url = publicUrl;
  }

  const { error } = await supabase.from('products').insert({
    name,
    description,
    price,
    category,
    initial_stock,
    current_stock: initial_stock,
    quantity: initial_stock, // Legacy field
    image_url,
    stock_status: initial_stock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
    last_updated: new Date().toISOString()
  });

  if (error) throw new Error('Failed to add product: ' + error.message);
  revalidatePath('/admin/dashboard');
  revalidatePath('/');
}

export async function updateProduct(id: string, formData: FormData) {
  await checkAuth();

  const price = formData.get('price') as string;
  const current_stock = formData.get('current_stock') as string;
  const image = formData.get('image') as File;

  const updates: any = {
    last_updated: new Date().toISOString()
  };

  if (price) {
    updates.price = parseFloat(price);
  }
  
  if (current_stock) {
    const stockValue = parseInt(current_stock);
    updates.current_stock = stockValue;
    updates.quantity = stockValue; // Update legacy field
    updates.stock_status = stockValue > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';
  }

  // Handle image update
  if (image && image.size > 0) {
    const fileName = `${Date.now()}-${image.name}`;
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, image);

    if (uploadError) throw new Error('Image upload failed: ' + uploadError.message);
    
    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);
      
    updates.image_url = publicUrl;
  }

  const { error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id);

  if (error) throw new Error('Failed to update product: ' + error.message);
  revalidatePath('/admin/dashboard');
  revalidatePath('/');
}

export async function deleteProduct(id: string) {
  await checkAuth();
  
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error('Failed to delete product: ' + error.message);
  revalidatePath('/admin/dashboard');
  revalidatePath('/');
}

export async function deleteProductImage(id: string) {
  await checkAuth();

  const { error } = await supabase
    .from('products')
    .update({ 
      image_url: null,
      last_updated: new Date().toISOString()
    })
    .eq('id', id);

  if (error) throw new Error('Failed to remove image: ' + error.message);
  revalidatePath('/admin/dashboard');
  revalidatePath('/');
}

// ============================================
// HELPER FUNCTIONS FOR FLEXIBLE BULK UPLOAD
// ============================================

/**
 * Normalize header names: lowercase, remove spaces/special chars
 */
function normalizeHeader(header: string): string {
  return header
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]/g, '') // Keep alphanumeric + Arabic chars
    .replace(/\s+/g, '');
}

/**
 * Dynamic field mapper with multi-language support
 */
function mapFieldValue(row: any, fieldMappings: string[]): any {
  for (const mapping of fieldMappings) {
    const normalizedMapping = normalizeHeader(mapping);
    
    // Check all keys in the row
    for (const key in row) {
      const normalizedKey = normalizeHeader(key);
      if (normalizedKey === normalizedMapping) {
        return row[key];
      }
    }
  }
  return null;
}

/**
 * Sanitize price: Remove currency symbols and text, parse as number
 * Handles: "LE 100", "$50.99", "100 EGP", "50 جنيه", "Price: 75"
 */
function sanitizePrice(value: any): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  // Convert to string
  let priceStr = String(value).trim();

  // Remove common currency symbols and text
  priceStr = priceStr
    .replace(/[LE|EGP|USD|EUR|GBP|\$|€|£|جنيه|ريال|درهم]/gi, '') // Currency symbols
    .replace(/[a-zA-Z\u0600-\u06FF]/g, '') // Remove all letters (English + Arabic)
    .replace(/[^\d.,\-]/g, '') // Keep only digits, dots, commas, minus
    .replace(/,/g, '.') // Replace comma with dot for decimal
    .trim();

  // Parse as float
  const parsed = parseFloat(priceStr);

  // Validate
  if (isNaN(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

/**
 * Sanitize stock: Parse as integer, handle various formats
 */
function sanitizeStock(value: any): number {
  if (value === null || value === undefined || value === '') {
    return 0;
  }

  // Convert to string and remove non-numeric chars
  const stockStr = String(value).replace(/[^\d]/g, '');
  const parsed = parseInt(stockStr, 10);

  return isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

/**
 * Check if a row is completely empty
 */
function isEmptyRow(row: any): boolean {
  if (!row || typeof row !== 'object') {
    return true;
  }

  // Check if all values are null, undefined, or empty string
  return Object.values(row).every(value => {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string' && value.trim() === '') return true;
    return false;
  });
}

/**
 * Enhanced bulk upload with flexible mapping and graceful error handling
 */
export async function bulkUploadProducts(formData: FormData) {
  await checkAuth();

  try {
    const dataString = formData.get('data') as string;
    const rawProducts = JSON.parse(dataString);

    if (!Array.isArray(rawProducts) || rawProducts.length === 0) {
      return { 
        success: false, 
        error: 'No data found in file. Please ensure the file contains product data.' 
      };
    }

    // Filter out completely empty rows
    const products = rawProducts.filter(row => !isEmptyRow(row));

    if (products.length === 0) {
      return { 
        success: false, 
        error: 'All rows in the file are empty. Please add product data.' 
      };
    }

    // Field mappings for dynamic header detection
    const fieldMappings = {
      name: [
        'name', 'productname', 'product_name', 'title', 'product', 'item',
        'اسم', 'اسمالمنتج', 'المنتج', 'العنوان'
      ],
      price: [
        'price', 'cost', 'amount', 'value', 'unitprice', 'unit_price',
        'السعر', 'سعر', 'التكلفة', 'المبلغ', 'القيمة'
      ],
      category: [
        'category', 'type', 'group', 'classification', 'dept', 'department',
        'الفئة', 'فئة', 'النوع', 'نوع', 'التصنيف', 'القسم'
      ],
      stock: [
        'stock', 'quantity', 'qty', 'amount', 'inventory', 'initial_stock',
        'initialstock', 'starting_stock', 'startingstock',
        'الكمية', 'كمية', 'المخزون', 'مخزون', 'العدد'
      ],
      description: [
        'description', 'desc', 'details', 'info', 'notes', 'about',
        'الوصف', 'وصف', 'التفاصيل', 'تفاصيل', 'معلومات', 'ملاحظات'
      ],
      image: [
        'image', 'imageurl', 'image_url', 'photo', 'picture', 'img', 'url',
        'الصورة', 'صورة', 'رابطالصورة'
      ]
    };

    const validProducts = [];
    const errors: string[] = [];
    const skipped: string[] = [];

    for (let i = 0; i < products.length; i++) {
      const row = products[i];
      const rowNumber = i + 1;

      try {
        // Extract and map fields dynamically
        const name = mapFieldValue(row, fieldMappings.name);
        const rawPrice = mapFieldValue(row, fieldMappings.price);
        const category = mapFieldValue(row, fieldMappings.category) || 'Uncategorized';
        const rawStock = mapFieldValue(row, fieldMappings.stock);
        const description = mapFieldValue(row, fieldMappings.description) || '';
        const image_url = mapFieldValue(row, fieldMappings.image) || '';

        // Sanitize data
        const price = sanitizePrice(rawPrice);
        const initial_stock = sanitizeStock(rawStock);

        // Validate required fields
        if (!name || typeof name !== 'string' || name.trim() === '') {
          errors.push(`Row ${rowNumber}: Missing product name`);
          continue;
        }

        if (price === null || price <= 0) {
          errors.push(`Row ${rowNumber}: Invalid price for "${name}" (got: ${rawPrice})`);
          continue;
        }

        // Check for duplicates in database
        const { data: existing } = await supabase
          .from('products')
          .select('id')
          .eq('name', name.trim())
          .single();

        if (existing) {
          skipped.push(`Row ${rowNumber}: "${name}" already exists in database`);
          continue;
        }

        // Add to valid products
        validProducts.push({
          name: name.trim(),
          description: description ? String(description).trim() : '',
          price: Math.round(price * 100) / 100, // Round to 2 decimals
          category: category ? String(category).trim() : 'Uncategorized',
          initial_stock,
          current_stock: initial_stock,
          quantity: initial_stock, // Legacy field
          image_url: image_url ? String(image_url).trim() : null,
          stock_status: initial_stock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
          last_updated: new Date().toISOString()
        });

      } catch (rowError: any) {
        errors.push(`Row ${rowNumber}: ${rowError.message}`);
      }
    }

    // Prepare response summary
    const totalRows = products.length;
    const successCount = validProducts.length;
    const errorCount = errors.length;
    const skippedCount = skipped.length;

    // If no valid products, return detailed error
    if (validProducts.length === 0) {
      return {
        success: false,
        error: 'No valid products to upload',
        summary: {
          total: totalRows,
          successful: 0,
          failed: errorCount,
          skipped: skippedCount
        },
        details: {
          errors: errors.slice(0, 10), // Show first 10 errors
          skipped: skipped.slice(0, 10) // Show first 10 skipped
        }
      };
    }

    // Bulk insert valid products
    const { error: insertError } = await supabase
      .from('products')
      .insert(validProducts);

    if (insertError) {
      return { 
        success: false, 
        error: `Database error: ${insertError.message}`,
        summary: {
          total: totalRows,
          successful: 0,
          failed: totalRows,
          skipped: 0
        }
      };
    }

    // Revalidate pages
    revalidatePath('/admin/dashboard');
    revalidatePath('/');
    revalidatePath('/products');

    // Return detailed success response
    return {
      success: true,
      message: `Successfully uploaded ${successCount} product${successCount !== 1 ? 's' : ''}${errorCount > 0 ? `. Failed: ${errorCount} row${errorCount !== 1 ? 's' : ''}` : ''}${skippedCount > 0 ? `. Skipped: ${skippedCount} duplicate${skippedCount !== 1 ? 's' : ''}` : ''}.`,
      summary: {
        total: totalRows,
        successful: successCount,
        failed: errorCount,
        skipped: skippedCount
      },
      details: {
        errors: errors.length > 0 ? errors.slice(0, 10) : undefined,
        skipped: skipped.length > 0 ? skipped.slice(0, 10) : undefined,
        moreErrors: errors.length > 10 ? `... and ${errors.length - 10} more errors` : undefined,
        moreSkipped: skipped.length > 10 ? `... and ${skipped.length - 10} more skipped` : undefined
      }
    };

  } catch (error: any) {
    return { 
      success: false, 
      error: `Upload failed: ${error.message || 'Unknown error'}`,
      summary: {
        total: 0,
        successful: 0,
        failed: 0,
        skipped: 0
      }
    };
  }
}
