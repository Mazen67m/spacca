'use client';

import * as React from 'react';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { OrderCard } from './OrderCard';
import { ORDER_COLUMNS } from '@/lib/utils/orders';
import { DeliveryAssignment } from './DeliveryAssignment';
import { updateOrderStatus } from '@/lib/actions/orders';
import { Search, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';

interface OrderFeedProps {
  initialOrders: any[];
}

export function OrderFeed({ initialOrders }: OrderFeedProps) {
  const orders = useRealtimeOrders(initialOrders);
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search order, customer…"
            className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          />
        </div>

        {pendingOrders.length > 0 && (
          <button
            onClick={handleBulkConfirm}
            disabled={isBulkConfirming}
            className="flex items-center gap-2 rounded-lg bg-brand-secondary px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-primary disabled:opacity-60"
          >
            <CheckCheck className="h-4 w-4" />
            {isBulkConfirming ? 'Confirming…' : `Confirm all (${pendingOrders.length})`}
          </button>
        )}
      </div>

      {/* Kanban board */}
      <div className="flex h-[calc(100vh-18rem)] gap-4 overflow-x-auto pb-4 no-scrollbar">
        {ORDER_COLUMNS.map((column) => (
          <div key={column.id} className="flex h-full w-72 flex-shrink-0 flex-col rounded-xl bg-stone-200/50 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-stone-700">{column.label}</h3>
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-stone-600 shadow-sm">
                {groupedOrders[column.id].length}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto no-scrollbar pr-0.5">
              {groupedOrders[column.id].length === 0 ? (
                <div className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-stone-300">
                  <span className="text-xs text-stone-400">No orders</span>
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
