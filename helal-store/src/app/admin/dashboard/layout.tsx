import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import LogoutButton from './LogoutButton';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 p-6 flex flex-col">
        <h1 className="text-2xl font-bold text-yellow-400 mb-8">Helal Admin</h1>
        <nav className="flex-1 space-y-2">
          <a href="/admin/dashboard" className="block p-3 rounded bg-gray-700 text-white font-medium">
            Products & Inventory
          </a>
          <a href="#" className="block p-3 rounded hover:bg-gray-700 text-gray-400 transition-colors">
            Orders (Coming Soon)
          </a>
        </nav>
        <LogoutButton />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
