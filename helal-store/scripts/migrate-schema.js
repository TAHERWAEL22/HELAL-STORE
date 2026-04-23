const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('\n🔄 Helal Store Schema Migration');
console.log('='.repeat(60));

if (!supabaseUrl || !supabaseKey) {
  console.error('\n❌ Missing Supabase credentials!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function migrateSchema() {
  try {
    console.log('\n📊 Step 1: Checking current schema...');
    
    // Check if new columns exist
    const { data: products, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .limit(1);

    if (fetchError) {
      console.error('❌ Error fetching products:', fetchError.message);
      console.log('\n⚠️  Please run the SQL migration manually:');
      console.log('   1. Go to Supabase SQL Editor');
      console.log('   2. Run the migration commands from db_schema.sql');
      process.exit(1);
    }

    const hasNewColumns = products && products[0] && 
      'initial_stock' in products[0] && 
      'current_stock' in products[0];

    if (hasNewColumns) {
      console.log('✅ New columns already exist');
    } else {
      console.log('\n⚠️  New columns not found!');
      console.log('\n📋 Please run this SQL in Supabase SQL Editor:');
      console.log(`
ALTER TABLE products ADD COLUMN IF NOT EXISTS initial_stock INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS current_stock INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;

-- Update existing products to use new columns
UPDATE products SET initial_stock = quantity, current_stock = quantity WHERE initial_stock = 0;

-- Add computed column for sold_quantity (PostgreSQL 12+)
ALTER TABLE products ADD COLUMN IF NOT EXISTS sold_quantity INTEGER GENERATED ALWAYS AS (initial_stock - current_stock) STORED;
      `);
      console.log('\nAfter running the SQL, run this script again.');
      process.exit(1);
    }

    // Step 2: Migrate existing data
    console.log('\n🔄 Step 2: Migrating existing product data...');
    
    const { data: allProducts } = await supabase
      .from('products')
      .select('*');

    if (allProducts && allProducts.length > 0) {
      let migratedCount = 0;
      
      for (const product of allProducts) {
        // Only migrate if initial_stock is 0 (not yet migrated)
        if (product.initial_stock === 0 && product.quantity > 0) {
          const { error: updateError } = await supabase
            .from('products')
            .update({
              initial_stock: product.quantity,
              current_stock: product.quantity,
              last_updated: new Date().toISOString()
            })
            .eq('id', product.id);

          if (!updateError) {
            migratedCount++;
          }
        }
      }

      console.log(`   ✅ Migrated ${migratedCount} products`);
    } else {
      console.log('   ℹ️  No products to migrate');
    }

    // Step 3: Verify migration
    console.log('\n🔍 Step 3: Verifying migration...');
    
    const { data: verifyProducts } = await supabase
      .from('products')
      .select('name, quantity, initial_stock, current_stock, sold_quantity')
      .limit(5);

    if (verifyProducts && verifyProducts.length > 0) {
      console.log('\n   Sample products:');
      verifyProducts.forEach(p => {
        console.log(`   - ${p.name}: Initial=${p.initial_stock}, Current=${p.current_stock}, Sold=${p.sold_quantity || 0}`);
      });
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ SCHEMA MIGRATION COMPLETE!');
    console.log('='.repeat(60));
    console.log('\n🎉 Your database is now ready for advanced inventory management!');
    console.log('');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrateSchema();
