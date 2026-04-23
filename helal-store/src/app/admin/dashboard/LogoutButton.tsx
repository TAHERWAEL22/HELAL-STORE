'use client';

import { useRouter } from 'next/navigation';
import { logoutAdmin } from '@/app/actions/auth';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await logoutAdmin();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="w-full p-3 text-left text-red-400 hover:bg-gray-700 rounded transition-colors"
    >
      Logout
    </button>
  );
}
