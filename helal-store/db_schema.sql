-- =============================================
-- Database Schema for Helal Store
-- =============================================

-- ---------------------------------------------
-- Table: Products
-- Description: Stores product inventory information with advanced tracking
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  initial_stock INTEGER NOT NULL DEFAULT 0,
  current_stock INTEGER NOT NULL DEFAULT 0,
  sold_quantity INTEGER GENERATED ALWAYS AS (initial_stock - current_stock) STORED,
  quantity INTEGER NOT NULL DEFAULT 0, -- Legacy field for backward compatibility
  stock_status TEXT DEFAULT 'IN_STOCK' CHECK (stock_status IN ('IN_STOCK', 'OUT_OF_STOCK')),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------
-- Table: Admins
-- Description: Stores admin credentials (hashed)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------
-- Table: Orders
-- Description: Stores customer orders
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('CASH', 'ONLINE')),
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------
-- Security: Row Level Security (RLS)
-- ---------------------------------------------
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------
-- Policies: Access Control
-- ---------------------------------------------

-- Policy: Allow public read access to products
CREATE POLICY "Public products are viewable by everyone" ON products
  FOR SELECT USING (true);

-- Policy: Allow public to insert products (for admin operations)
CREATE POLICY "Allow insert products" ON products
  FOR INSERT WITH CHECK (true);

-- Policy: Allow public to update products (for admin operations)
CREATE POLICY "Allow update products" ON products
  FOR UPDATE USING (true);

-- Policy: Allow public to delete products (for admin operations)
CREATE POLICY "Allow delete products" ON products
  FOR DELETE USING (true);

-- Policy: Allow public to create orders (e.g., guest checkout)
CREATE POLICY "Everyone can create orders" ON orders
  FOR INSERT WITH CHECK (true);

-- Note: Admin policies should be added after configuring the authentication provider.

-- ---------------------------------------------
-- Migration: Add new columns to existing products table
-- ---------------------------------------------
-- Run this if upgrading from old schema:
-- ALTER TABLE products ADD COLUMN IF NOT EXISTS initial_stock INTEGER NOT NULL DEFAULT 0;
-- ALTER TABLE products ADD COLUMN IF NOT EXISTS current_stock INTEGER NOT NULL DEFAULT 0;
-- ALTER TABLE products ADD COLUMN IF NOT EXISTS sold_quantity INTEGER GENERATED ALWAYS AS (initial_stock - current_stock) STORED;
-- ALTER TABLE products ADD COLUMN IF NOT EXISTS last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;

-- Update existing data to use new columns:
-- UPDATE products SET initial_stock = quantity, current_stock = quantity WHERE initial_stock = 0;

