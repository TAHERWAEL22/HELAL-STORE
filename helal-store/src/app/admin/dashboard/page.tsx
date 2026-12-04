import { supabaseAdmin as supabase } from '@/utils/supabase/admin';
import AdminDashboard from '@/components/AdminDashboard';
import OrdersManagement from '@/components/OrdersManagement';
import { Product } from '@/types';
import { Order } from '@/types/order';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const revalidate = 0; // Disable cache for admin dashboard

export default async function AdminDashboardPage() {
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-2">
        <div className="flex gap-2">
          <a
            href="#products"
            className="px-6 py-3 rounded-lg font-bold text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
          >
            📦 Products
          </a>
          <a
            href="#orders"
            className="px-6 py-3 rounded-lg font-bold text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
          >
            🛒 Orders
          </a>
        </div>
      </div>

      {/* Products Section */}
      <div id="products">
        <AdminDashboard products={(products as Product[]) || []} />
      </div>

      {/* Orders Section */}
      <div id="orders" className="mt-12">
        <OrdersManagement initialOrders={(orders as Order[]) || []} />
      </div>
    </div>
  );
}
