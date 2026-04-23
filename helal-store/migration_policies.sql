-- Allow public to manage products (insert/update/delete) - For Development Mode
CREATE POLICY "Allow full access to products" ON products
  FOR ALL USING (true) WITH CHECK (true);

-- Allow public to select/update orders (so Admin dashboard can see them) - For Development Mode
CREATE POLICY "Allow public read/update orders" ON orders
  FOR SELECT USING (true);

CREATE POLICY "Allow public update orders" ON orders
  FOR UPDATE USING (true) WITH CHECK (true);
