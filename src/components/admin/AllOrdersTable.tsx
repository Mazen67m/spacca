'use client';

import * as React from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { openPrintView } from '@/lib/utils/printer';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Search, Filter, Printer, ChevronDown, RefreshCw, CheckCircle2, Banknote } from 'lucide-react';
import { markOrderPaid, markOrderPrinted, updateOrderStatus, cancelOrder } from '@/lib/actions/orders';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_VARIANT: Record<string, any> = {
  pending: 'warning',
  confirmed: 'info',
  preparing: 'info',
  ready: 'success',
  out_for_delivery: 'warning',
  delivered: 'success',
  cancelled: 'error',
};

interface Props {
  initialOrders: any[];
}

export function AllOrdersTable({ initialOrders }: Props) {
  const [orders, setOrders] = React.useState<any[]>(initialOrders);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [cancelTarget, setCancelTarget] = React.useState<any | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  // ── Live Realtime subscription ──────────────────────────────────────────────
  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel('all-orders-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (p) => {
        setOrders(prev => [p.new as any, ...prev]);
        toast.success(`New order: ${(p.new as any).order_number}`);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (p) => {
        setOrders(prev => prev.map(o => o.id === p.new.id ? { ...o, ...p.new } : o));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'orders' }, (p) => {
        setOrders(prev => prev.filter(o => o.id !== p.old.id));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // ── Filtering (client-side) ─────────────────────────────────────────────────
  const filtered = React.useMemo(() => {
    return orders.filter(o => {
      const q = search.toLowerCase();
      const matchesSearch = !q || (
        o.order_number?.toLowerCase().includes(q) ||
        o.customer_name?.toLowerCase().includes(q) ||
        o.customer_phone?.toLowerCase().includes(q) ||
        o.address?.toLowerCase().includes(q)
      );
      const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
      const orderDate = new Date(o.created_at);
      const matchesFrom = !dateFrom || orderDate >= new Date(dateFrom);
      const matchesTo = !dateTo || orderDate <= new Date(dateTo + 'T23:59:59');
      return matchesSearch && matchesStatus && matchesFrom && matchesTo;
    });
  }, [orders, search, statusFilter, dateFrom, dateTo]);

  const handlePrint = async (order: any) => {
    openPrintView(order);
    if (!order.printed_at) await markOrderPrinted(order.id);
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setIsLoading(true);
    const res = await cancelOrder(cancelTarget.id);
    if (res.success) { toast.success('Order cancelled'); setCancelTarget(null); }
    else toast.error(res.error || 'Failed');
    setIsLoading(false);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const res = await updateOrderStatus(orderId, newStatus);
    if (!res.success) toast.error(res.error || 'Failed to update');
  };

  return (
    <>
      {/* Filters bar */}
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Order #, customer, phone, address…"
            className="w-full rounded-lg border border-stone-200 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          />
        </div>

        {/* Status */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="appearance-none rounded-lg border border-stone-200 py-2 pl-9 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
        </div>

        {/* Date from */}
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <span>From</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="rounded-lg border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary" />
        </div>

        {/* Date to */}
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <span>To</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="rounded-lg border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary" />
        </div>

        {/* Reset */}
        {(search || statusFilter !== 'all' || dateFrom || dateTo) && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setStatusFilter('all'); setDateFrom(''); setDateTo(''); }}>
            <RefreshCw className="h-4 w-4 mr-1" /> Reset
          </Button>
        )}

        <span className="ml-auto text-xs text-stone-400 self-end">{filtered.length} orders</span>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-stone-600">
            <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Rider</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-stone-400">No orders match your filters.</td>
                </tr>
              )}
              {filtered.map(order => (
                <React.Fragment key={order.id}>
                  <tr
                    className="hover:bg-stone-50 transition-colors cursor-pointer"
                    onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  >
                    <td className="px-4 py-3 font-bold text-stone-900">{order.order_number}</td>
                    <td className="px-4 py-3 text-xs text-stone-400 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-stone-900">{order.customer_name}</div>
                      <div className="text-xs text-stone-400">{order.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3 max-w-[180px] truncate text-xs">{order.address}</td>
                    <td className="px-4 py-3 font-semibold text-brand-primary">${order.total_price?.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANT[order.status] || 'default'}>
                        {order.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {order.payment_status === 'paid' ? (
                        <span className="flex items-center gap-1 w-fit rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                          <CheckCircle2 className="h-3 w-3" /> Paid
                        </span>
                      ) : (
                        <button
                          onClick={async (e) => { e.stopPropagation(); const r = await markOrderPaid(order.id); if (r.success) { setOrders(prev => prev.map(o => o.id === order.id ? { ...o, payment_status: 'paid' } : o)); toast.success('Marked paid'); } else toast.error(r.error || 'Failed'); }}
                          className="flex items-center gap-1 rounded-full border border-dashed border-stone-300 px-2 py-0.5 text-xs font-medium text-stone-400 transition hover:border-green-400 hover:bg-green-50 hover:text-green-700"
                        >
                          <Banknote className="h-3 w-3" /> Unpaid
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">{order.delivery_personnel?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handlePrint(order)}
                          title="Print"
                          className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        {order.status === 'pending' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'confirmed')}
                            className="rounded-md px-2 py-1 text-xs font-medium bg-green-100 text-green-700 hover:bg-green-200 transition"
                          >Confirm</button>
                        )}
                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                          <button
                            onClick={() => setCancelTarget(order)}
                            className="rounded-md px-2 py-1 text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition"
                          >Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded row — items */}
                  {expandedId === order.id && (
                    <tr className="bg-stone-50 border-b border-stone-200">
                      <td colSpan={9} className="px-6 py-3">
                        <div className="flex flex-wrap gap-6 text-sm">
                          <div>
                            <p className="font-semibold text-stone-700 mb-1">Items</p>
                            <ul className="space-y-0.5 text-stone-600">
                              {(order.items || []).map((item: any, i: number) => (
                                <li key={i}>{item.qty}× {item.name} — ${(item.final_price * item.qty).toFixed(2)}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-semibold text-stone-700 mb-1">Summary</p>
                            <p className="text-stone-500">Subtotal: ${order.subtotal?.toFixed(2)}</p>
                            <p className="text-stone-500">Discount: -${order.discount_total?.toFixed(2)}</p>
                            <p className="text-stone-500">Delivery: ${order.delivery_fee?.toFixed(2)}</p>
                            <p className="font-semibold text-stone-800">Total: ${order.total_price?.toFixed(2)}</p>
                          </div>
                          {order.notes && (
                            <div>
                              <p className="font-semibold text-stone-700 mb-1">Notes</p>
                              <p className="text-stone-500 italic">{order.notes}</p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title={`Cancel Order ${cancelTarget?.order_number}?`}
        message="This cannot be undone."
        isDestructive
        isLoading={isLoading}
      />
    </>
  );
}
