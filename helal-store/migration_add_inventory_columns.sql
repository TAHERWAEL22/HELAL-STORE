-- =============================================
-- Helal Store - Advanced Inventory Migration
-- Run this SQL in Supabase SQL Editor
-- =============================================

-- Step 1: Add new columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS initial_stock INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS current_stock INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;

-- Step 2: Migrate existing data from quantity to new columns
UPDATE products 
SET 
  initial_stock = quantity, 
  current_stock = quantity,
  last_updated = timezone('utc'::text, now())
WHERE initial_stock = 0 AND quantity > 0;

-- Step 3: Add computed column for sold_quantity (auto-calculated)
-- Note: This requires PostgreSQL 12+ (Supabase supports this)
ALTER TABLE products ADD COLUMN IF NOT EXISTS sold_quantity INTEGER GENERATED ALWAYS AS (initial_stock - current_stock) STORED;

-- Step 4: Update RLS policies to allow all operations
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow insert products" ON products;
DROP POLICY IF EXISTS "Allow update products" ON products;
DROP POLICY IF EXISTS "Allow delete products" ON products;

-- Create new policies for full CRUD access
CREATE POLICY "Allow insert products" ON products
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update products" ON products
  FOR UPDATE USING (true);

CREATE POLICY "Allow delete products" ON products
  FOR DELETE USING (true);

-- Step 5: Verify the migration
SELECT 
  name,
  quantity as old_quantity,
  initial_stock,
  current_stock,
  sold_quantity,
  last_updated
FROM products
LIMIT 5;

-- =============================================
-- Migration Complete!
-- =============================================
-- You should see:
-- - initial_stock = quantity (for existing products)
-- - current_stock = quantity (for existing products)
-- - sold_quantity = 0 (for existing products)
-- - last_updated = current timestamp
-- =============================================
