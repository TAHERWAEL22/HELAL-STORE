// Order types
export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  items: OrderItem[];
  total_price: number;
  payment_method: 'Cash' | 'Online';
  status: 'Pending' | 'Preparing' | 'Shipped' | 'Delivered' | 'Cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = Order['status'];
