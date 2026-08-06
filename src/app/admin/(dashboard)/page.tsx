import { fetchAdminActiveOrders } from '@/lib/actions/orders';
import { fetchActiveShift } from '@/lib/actions/shifts';
import { fetchDashboardStats } from '@/lib/actions/settings';
import { OrderFeed } from '@/components/admin/OrderFeed';
import { LiveDashboardStats } from '@/components/admin/LiveDashboardStats';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const [activeOrders, activeShift, stats] = await Promise.all([
    fetchAdminActiveOrders(),
    fetchActiveShift(),
    fetchDashboardStats(),
  ]);

  const shiftStartedAt = activeShift
    ? new Date(activeShift.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Live Orders</h1>
          <p className="text-sm text-stone-500 mt-1">Manage current shift orders</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-stone-500 bg-white px-3 py-1.5 rounded-full border border-stone-200 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          Live updating
        </div>
      </div>

      {/* KPI Stats — live, no refresh needed */}
      <LiveDashboardStats initialStats={stats} />


      {/* Shift Status Banner */}
      {!activeShift ? (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
          <div className="flex-1 text-sm text-amber-800">
            <span className="font-semibold">No active shift.</span> New orders from customers will be rejected.
          </div>
          <Link
            href="/admin/shifts"
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 transition-colors flex-shrink-0"
          >
            Open a Shift →
          </Link>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2 flex-shrink-0">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span className="text-sm text-green-800 font-medium">
            Shift active since {shiftStartedAt}
          </span>
          <span className="ml-auto text-xs text-green-600">
            Opening cash: L.E. {activeShift.opening_cash.toFixed(2)}
          </span>
        </div>
      )}

      {/* Order Feed */}
      <div className="flex-1 min-h-0">
        <OrderFeed initialOrders={activeOrders} />
      </div>
    </div>
  );
}
