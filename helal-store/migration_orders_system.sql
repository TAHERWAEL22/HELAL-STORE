-- ============================================
-- REAL-TIME ORDER MANAGEMENT SYSTEM
-- Migration: Orders Table + RLS Policies
-- ============================================

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  items JSONB NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('Cash', 'Online')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Preparing', 'Shipped', 'Delivered', 'Cancelled')),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public to insert orders" ON orders;
DROP POLICY IF EXISTS "Allow admins to view all orders" ON orders;
DROP POLICY IF EXISTS "Allow admins to update orders" ON orders;
DROP POLICY IF EXISTS "Allow customers to view their own orders" ON orders;

-- Policy 1: Allow anyone to insert orders (for checkout)
CREATE POLICY "Allow public to insert orders"
ON orders
FOR INSERT
TO public
WITH CHECK (true);

-- Policy 2: Allow admins to view all orders
CREATE POLICY "Allow admins to view all orders"
ON orders
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admins
    WHERE admins.id = auth.uid()
  )
);

-- Policy 3: Allow admins to update orders
CREATE POLICY "Allow admins to update orders"
ON orders
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admins
    WHERE admins.id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM admins
    WHERE admins.id = auth.uid()
  )
);

-- Policy 4: Allow customers to view their own orders (by email)
CREATE POLICY "Allow customers to view their own orders"
ON orders
FOR SELECT
TO public
USING (customer_email = current_setting('request.jwt.claims', true)::json->>'email');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS orders_updated_at_trigger ON orders;
CREATE TRIGGER orders_updated_at_trigger
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_orders_updated_at();

-- Enable Realtime for orders table
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- Create function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  counter INTEGER;
BEGIN
  -- Get count of orders today
  SELECT COUNT(*) INTO counter
  FROM orders
  WHERE DATE(created_at) = CURRENT_DATE;
  
  -- Generate order number: ORD-YYYYMMDD-XXXX
  new_number := 'ORD-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD((counter + 1)::TEXT, 4, '0');
  
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate order number
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_order_number_trigger ON orders;
CREATE TRIGGER set_order_number_trigger
BEFORE INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION set_order_number();

-- Insert sample order for testing (optional)
-- INSERT INTO orders (customer_name, customer_email, customer_phone, items, total_price, payment_method, status)
-- VALUES (
--   'Test Customer',
--   'test@example.com',
--   '01234567890',
--   '[{"id": "1", "name": "Test Product", "price": 29.99, "quantity": 2}]'::jsonb,
--   59.98,
--   'Cash',
--   'Pending'
-- );

-- Grant permissions
GRANT SELECT, INSERT ON orders TO anon;
GRANT ALL ON orders TO authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Orders table created successfully';
  RAISE NOTICE '✅ RLS policies applied';
  RAISE NOTICE '✅ Realtime enabled';
  RAISE NOTICE '✅ Order number auto-generation configured';
  RAISE NOTICE '';
  RAISE NOTICE '🔐 Security:';
  RAISE NOTICE '   - Public can INSERT orders (checkout)';
  RAISE NOTICE '   - Admins can SELECT/UPDATE all orders';
  RAISE NOTICE '   - Customers can SELECT their own orders';
  RAISE NOTICE '';
  RAISE NOTICE '📊 Ready for real-time order management!';
END $$;
