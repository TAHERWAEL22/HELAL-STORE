/**
 * Test Order System
 * Creates a sample order to test real-time notifications
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestOrder() {
  console.log('🧪 Creating test order...\n');

  const testOrder = {
    customer_name: 'Test Customer',
    customer_email: 'test@example.com',
    customer_phone: '01234567890',
    items: [
      {
        id: '1',
        name: 'Test Product 1',
        price: 29.99,
        quantity: 2,
        image_url: 'https://via.placeholder.com/100'
      },
      {
        id: '2',
        name: 'Test Product 2',
        price: 49.99,
        quantity: 1,
        image_url: 'https://via.placeholder.com/100'
      }
    ],
    total_price: 109.97,
    payment_method: 'Cash',
    status: 'Pending',
    notes: 'This is a test order for real-time notification testing'
  };

  try {
    const { data, error } = await supabase
      .from('orders')
      .insert(testOrder)
      .select()
      .single();

    if (error) {
      console.error('❌ Error creating test order:', error.message);
      process.exit(1);
    }

    console.log('✅ Test order created successfully!\n');
    console.log('📋 Order Details:');
    console.log(`   Order Number: ${data.order_number}`);
    console.log(`   Customer: ${data.customer_name}`);
    console.log(`   Email: ${data.customer_email}`);
    console.log(`   Total: $${data.total_price}`);
    console.log(`   Status: ${data.status}`);
    console.log(`   Payment: ${data.payment_method}`);
    console.log('\n🔔 Check your admin dashboard for the notification!');
    console.log('   URL: http://localhost:3000/admin/dashboard#orders\n');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

createTestOrder();
