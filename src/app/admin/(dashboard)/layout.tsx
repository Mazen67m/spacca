import { requireAdminSession } from '@/lib/supabase/server';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'Dashboard | SPACCA',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminSession();

  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      {/* Fixed Sidebar */}
      <div className="w-64 flex-shrink-0 border-r border-stone-200 bg-white">
        <AdminSidebar userEmail={user.email || 'Admin'} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto">
        <main className="p-8">
          {children}
        </main>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}
