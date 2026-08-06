'use client';

import * as React from 'react';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { OrderCard } from './OrderCard';
import { ORDER_COLUMNS } from '@/lib/utils/orders';
import { DeliveryAssignment } from './DeliveryAssignment';
import { updateOrderStatus } from '@/lib/actions/orders';
import { Search, CheckCheck, Wifi, WifiOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface OrderFeedProps {
  initialOrders: any[];
}

function RealtimeIndicator({ status }: { status: 'connecting' | 'live' | 'polling' | 'error' }) {
  if (status === 'live') {
    return (
      <div
        className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
        style={{ background: 'rgba(22,163,74,0.12)', color: '#16A34A' }}
        title="Connected via Supabase Realtime"
      >
        <span className="relative flex h-2 w-2">
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
            style={{ background: '#16A34A' }}
          />
          <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#16A34A' }} />
        </span>
        <Wifi className="h-3 w-3" />
        Live
      </div>
    );
  }

  if (status === 'polling') {
    return (
      <div
        className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
        style={{ background: 'rgba(255,213,79,0.2)', color: '#92700A' }}
        title="Real-time unavailable — polling every 15s"
      >
        <Loader2 className="h-3 w-3 animate-spin" />
        Polling
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
        style={{ background: 'rgba(229,57,53,0.1)', color: '#E53935' }}
        title="Real-time connection error"
      >
        <WifiOff className="h-3 w-3" />
        Disconnected
      </div>
    );
  }

  // connecting
  return (
    <div
      className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
      style={{ background: 'rgba(49,27,146,0.08)', color: '#311B92' }}
    >
      <Loader2 className="h-3 w-3 animate-spin" />
      Connecting…
    </div>
  );
}

export function OrderFeed({ initialOrders }: OrderFeedProps) {
  const { orders, realtimeStatus } = useRealtimeOrders(initialOrders);
  const [assignOrderId, setAssignOrderId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [isBulkConfirming, setIsBulkConfirming] = React.useState(false);

  // Filter by search query across order number, customer name, address
  const filteredOrders = React.useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.toLowerCase();
    return orders.filter(o =>
      o.order_number?.toLowerCase().includes(q) ||
      o.customer_name?.toLowerCase().includes(q) ||
      o.address?.toLowerCase().includes(q)
    );
  }, [orders, search]);

  // Group orders by status
  const groupedOrders = React.useMemo(() => {
    const groups = ORDER_COLUMNS.reduce((acc, col) => {
      acc[col.id] = [];
      return acc;
    }, {} as Record<string, any[]>);

    filteredOrders.forEach((order) => {
      if (groups[order.status]) {
        groups[order.status].push(order);
      }
    });

    return groups;
  }, [filteredOrders]);

  const pendingOrders = groupedOrders['pending'] || [];

  const handleBulkConfirm = async () => {
    if (pendingOrders.length === 0) return;
    setIsBulkConfirming(true);
    try {
      await Promise.all(pendingOrders.map(o => updateOrderStatus(o.id, 'confirmed')));
      toast.success(`${pendingOrders.length} order(s) confirmed`);
    } catch {
      toast.error('Some orders failed to confirm');
    } finally {
      setIsBulkConfirming(false);
    }
  };

  return (
    <>
      {/* Search + Bulk Actions toolbar */}
      <div className="mb-3 flex items-center gap-3 flex-shrink-0">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#311B92' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search order, customer…"
            className="w-full rounded-xl border bg-white py-2 pl-9 pr-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#311B92] transition-all"
            style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
          />
        </div>

        {/* Real-time status indicator */}
        <RealtimeIndicator status={realtimeStatus} />

        {pendingOrders.length > 0 && (
          <button
            onClick={handleBulkConfirm}
            disabled={isBulkConfirming}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-sm transition disabled:opacity-60"
            style={{ background: '#E53935', boxShadow: '0 0 12px rgba(229,57,53,0.3)' }}
          >
            <CheckCheck className="h-4 w-4" />
            {isBulkConfirming ? 'Confirming…' : `Confirm all (${pendingOrders.length})`}
          </button>
        )}
      </div>

      {/* Kanban board */}
      <div className="flex h-[calc(100vh-18rem)] gap-4 overflow-x-auto pb-4 no-scrollbar">
        {ORDER_COLUMNS.map((column) => (
          <div key={column.id} className="flex h-full w-72 flex-shrink-0 flex-col rounded-xl p-3" style={{ background: '#F9F9F9', border: '1.5px solid rgba(49,27,146,0.12)' }}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold" style={{ color: '#311B92' }}>{column.label}</h3>
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-2 text-xs font-bold text-white shadow-sm" style={{ background: '#311B92' }}>
                {groupedOrders[column.id].length}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto no-scrollbar pr-0.5">
              {groupedOrders[column.id].length === 0 ? (
                <div className="flex h-20 items-center justify-center rounded-xl border-2 border-dashed" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
                  <span className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.4)' }}>No orders</span>
                </div>
              ) : (
                groupedOrders[column.id].map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onAssignDelivery={setAssignOrderId}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <DeliveryAssignment
        isOpen={!!assignOrderId}
        onClose={() => setAssignOrderId(null)}
        orderId={assignOrderId}
      />
    </>
  );
}
