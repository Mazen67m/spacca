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
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (p: any) => {
        setOrders(prev => [p.new as any, ...prev]);
        toast.success(`New order: ${(p.new as any).order_number}`);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (p: any) => {
        setOrders(prev => prev.map(o => o.id === p.new.id ? { ...o, ...p.new } : o));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'orders' }, (p: any) => {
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
      <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-white p-4 shadow-sm" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#311B92' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Order #, customer, phone, address…"
            className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#311B92]"
            style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
          />
        </div>

        {/* Status */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#311B92' }} />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="appearance-none rounded-lg border py-2 pl-9 pr-8 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#311B92]"
            style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
          >
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#311B92' }} />
        </div>

        {/* Date from */}
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: '#1A237E' }}>
          <span>From</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#311B92]" style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }} />
        </div>

        {/* Date to */}
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: '#1A237E' }}>
          <span>To</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#311B92]" style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }} />
        </div>

        {/* Reset */}
        {(search || statusFilter !== 'all' || dateFrom || dateTo) && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setStatusFilter('all'); setDateFrom(''); setDateTo(''); }}>
            <RefreshCw className="h-4 w-4 mr-1" /> Reset
          </Button>
        )}

        <span className="ml-auto text-xs font-semibold self-end" style={{ color: 'rgba(26,35,126,0.6)' }}>{filtered.length} orders</span>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase tracking-wider border-b" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)', color: '#311B92' }}>
              <tr>
                <th className="px-4 py-3.5 font-bold">Order #</th>
                <th className="px-4 py-3.5 font-bold">Time</th>
                <th className="px-4 py-3.5 font-bold">Customer</th>
                <th className="px-4 py-3.5 font-bold">Address</th>
                <th className="px-4 py-3.5 font-bold">Total</th>
                <th className="px-4 py-3.5 font-bold">Status</th>
                <th className="px-4 py-3.5 font-bold">Payment</th>
                <th className="px-4 py-3.5 font-bold">Rider</th>
                <th className="px-4 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>No orders match your filters.</td>
                </tr>
              )}
              {filtered.map(order => (
                <React.Fragment key={order.id}>
                  <tr
                    className="hover:bg-[rgba(49,27,146,0.03)] transition-colors cursor-pointer"
                    onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  >
                    <td className="px-4 py-3 font-bold" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>{order.order_number}</td>
                    <td className="px-4 py-3 text-xs font-medium whitespace-nowrap" style={{ color: 'rgba(26,35,126,0.6)' }}>
                      {new Date(order.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold" style={{ color: '#1A237E' }}>{order.customer_name}</div>
                      <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>{order.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3 max-w-[180px] truncate text-xs font-medium" style={{ color: '#1A237E' }}>{order.address}</td>
                    <td className="px-4 py-3 font-bold" style={{ color: '#311B92' }}>L.E. {order.total_price?.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANT[order.status] || 'default'}>
                        {order.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {order.payment_status === 'paid' ? (
                        <span className="flex items-center gap-1 w-fit rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Paid
                        </span>
                      ) : (
                        <button
                          onClick={async (e) => { e.stopPropagation(); const r = await markOrderPaid(order.id); if (r.success) { setOrders(prev => prev.map(o => o.id === order.id ? { ...o, payment_status: 'paid' } : o)); toast.success('Marked paid'); } else toast.error(r.error || 'Failed'); }}
                          className="flex items-center gap-1 rounded-full border border-dashed border-[rgba(49,27,146,0.3)] px-2.5 py-0.5 text-xs font-bold text-[#311B92] transition hover:bg-[rgba(49,27,146,0.08)]"
                        >
                          <Banknote className="h-3 w-3" /> Unpaid
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: '#1A237E' }}>{order.delivery_personnel?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handlePrint(order)}
                          title="Print"
                          className="rounded-md p-1.5 transition hover:bg-[rgba(49,27,146,0.08)]"
                          style={{ color: '#311B92' }}
                        >
                          <Printer className="h-4 w-4" />
                        </button>

                        <select
                          value={order.status}
                          onChange={e => handleStatusChange(order.id, e.target.value)}
                          className="rounded border bg-white px-2 py-1 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-[#311B92]"
                          style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#311B92' }}
                        >
                          {STATUS_OPTIONS.filter(s => s.value !== 'all').map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>

                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                          <button
                            onClick={() => setCancelTarget(order)}
                            title="Cancel order"
                            className="rounded p-1 text-xs font-bold text-[#E53935] hover:bg-red-50 transition"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Items detail row */}
                  {expandedId === order.id && (
                    <tr className="bg-[#F9F9F9]">
                      <td colSpan={9} className="px-6 py-4">
                        <div className="text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: '#311B92' }}>Order Items:</div>
                        <ul className="space-y-1 text-xs">
                          {order.items?.map((item: any, i: number) => (
                            <li key={i} className="flex justify-between font-semibold" style={{ color: '#1A237E' }}>
                              <span>{item.qty}x {item.name} {item.selected_variation ? `(${item.selected_variation})` : ''}</span>
                              <span>L.E. {(item.final_price * item.qty).toFixed(2)}</span>
                            </li>
                          ))}
                        </ul>
                        {order.notes && (
                          <div className="mt-2 text-xs font-semibold" style={{ color: '#E53935' }}>
                            <strong>Notes:</strong> {order.notes}
                          </div>
                        )}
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
