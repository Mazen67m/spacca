import { requireAdminSession } from '@/lib/supabase/server';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'مركز التحكم | On Public — Burger Planet',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminSession();

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: '#F9F9F9' }}
    >
      {/* Fixed Sidebar */}
      <div
        className="w-64 flex-shrink-0"
        style={{
          borderRight: '1px solid rgba(49,27,146,0.12)',
          background: '#FFFFFF',
        }}
      >
        <AdminSidebar userEmail={user.email || 'Admin'} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto" style={{ background: '#F9F9F9' }}>
        <main className="p-8">{children}</main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#1A237E',
            border: '1px solid rgba(49,27,146,0.2)',
            boxShadow: '0 4px 16px rgba(49,27,146,0.1)',
            borderRadius: 12,
            fontFamily: 'Inter, sans-serif',
          },
          success: { iconTheme: { primary: '#22C55E', secondary: '#FFFFFF' } },
          error:   { iconTheme: { primary: '#E53935', secondary: '#FFFFFF' } },
        }}
      />
    </div>
  );
}
