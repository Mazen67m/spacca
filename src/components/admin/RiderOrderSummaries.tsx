'use client';

import * as React from 'react';
import { markOrderPaid } from '@/lib/actions/orders';
import { CheckCircle2, Banknote, ChevronDown, ChevronUp, Bike, MapPin } from 'lucide-react';
import type { RiderOrderSummary } from '@/lib/actions/riders';
import toast from 'react-hot-toast';

interface Props {
  summaries: RiderOrderSummary[];
}

const STATUS_COLOR: Record<string, string> = {
  confirmed: 'text-blue-600 bg-blue-50',
  ready: 'text-amber-700 bg-amber-50',
  out_for_delivery: 'text-orange-700 bg-orange-50',
  delivered: 'text-emerald-700 bg-emerald-50',
};

export function RiderOrderSummaries({ summaries }: Props) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [paidIds, setPaidIds] = React.useState<Record<string, boolean>>({});

  const handleCollect = async (orderId: string) => {
    const res = await markOrderPaid(orderId);
    if (res.success) {
      setPaidIds(prev => ({ ...prev, [orderId]: true }));
      toast.success('Cash collected');
    } else {
      toast.error(res.error || 'Failed');
    }
  };

  const activeRiders = summaries.filter(s => s.totalOrders > 0);

  if (activeRiders.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-xs font-semibold" style={{ borderColor: 'rgba(49,27,146,0.15)', color: 'rgba(26,35,126,0.5)' }}>
        No riders have assigned orders today.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activeRiders.map(({ rider, orders, totalOrders, totalRevenue, totalFees, collectedCount, pendingCollectionCount }) => {
        const isExpanded = expandedId === rider.id;
        const hasUncollected = pendingCollectionCount > 0;
        const totalWithoutFees = totalRevenue - totalFees;

        return (
          <div
            key={rider.id}
            className="rounded-xl border bg-white shadow-sm overflow-hidden transition-all"
            style={{ borderColor: hasUncollected ? '#FFC107' : 'rgba(49,27,146,0.15)' }}
          >
            {/* Rider Header */}
            <button
              className="w-full flex items-center gap-4 p-4 hover:bg-[rgba(49,27,146,0.03)] transition-colors text-left"
              onClick={() => setExpandedId(isExpanded ? null : rider.id)}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full text-white font-bold text-sm flex-shrink-0" style={{ background: '#311B92' }}>
                {rider.name[0].toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base" style={{ color: '#311B92' }}>{rider.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    rider.current_status === 'busy' ? 'bg-amber-100 text-amber-800'
                    : rider.current_status === 'available' ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-stone-100 text-stone-600'
                  }`}>
                    {rider.current_status}
                  </span>
                </div>
                <div className="text-xs font-semibold mt-0.5" style={{ color: 'rgba(26,35,126,0.6)' }}>{rider.phone}</div>
              </div>

              {/* Stats row */}
              <div className="hidden sm:flex items-center gap-6 text-sm">
                <div className="text-center">
                  <div className="font-bold" style={{ color: '#1A237E' }}>{totalOrders}</div>
                  <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>orders</div>
                </div>
                <div className="text-center">
                  <div className="font-bold" style={{ color: '#1A237E' }}>L.E. {totalWithoutFees.toFixed(2)}</div>
                  <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>subtotal</div>
                </div>
                <div className="text-center">
                  <div className="font-bold" style={{ color: '#311B92' }}>L.E. {totalFees.toFixed(2)}</div>
                  <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>fees</div>
                </div>
                <div className="text-center">
                  <div className={`font-bold ${collectedCount === totalOrders ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {collectedCount}/{totalOrders}
                  </div>
                  <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>collected</div>
                </div>
              </div>

              {hasUncollected && (
                <span className="rounded-full px-2.5 py-0.5 text-xs font-bold flex-shrink-0" style={{ background: '#FFD54F', color: '#311B92' }}>
                  {pendingCollectionCount} uncollected
                </span>
              )}

              {isExpanded ? <ChevronUp className="h-4 w-4 flex-shrink-0" style={{ color: '#311B92' }} /> : <ChevronDown className="h-4 w-4 flex-shrink-0" style={{ color: '#311B92' }} />}
            </button>

            {/* Expanded Order List */}
            {isExpanded && (
              <div className="border-t divide-y" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
                {orders.map(order => {
                  const isPaid = paidIds[order.id] || order.payment_status === 'paid';
                  return (
                    <div key={order.id} className="flex items-center gap-4 px-4 py-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm" style={{ color: '#311B92' }}>{order.order_number}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${STATUS_COLOR[order.status] || 'bg-stone-100 text-stone-600'}`}>
                            {order.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-medium mt-0.5" style={{ color: 'rgba(26,35,126,0.6)' }}>
                          <MapPin className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">{order.address}</span>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-bold" style={{ color: '#311B92' }}>L.E. {order.total_price.toFixed(2)}</div>
                        <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>
                          subtotal: L.E. {(order.total_price - (order.delivery_fee || 0)).toFixed(2)} · fee: L.E. {(order.delivery_fee || 0).toFixed(2)}
                        </div>
                      </div>

                      {/* Payment action */}
                      <div className="flex-shrink-0">
                        {isPaid ? (
                          <span className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Collected
                          </span>
                        ) : (order.status === 'delivered' || order.status === 'out_for_delivery') ? (
                          <button
                            onClick={() => handleCollect(order.id)}
                            className="flex items-center gap-1 rounded-full border border-dashed border-[#311B92] bg-[#FFD54F] px-2.5 py-1 text-xs font-bold text-[#311B92] transition hover:bg-[#FFC107]"
                          >
                            <Banknote className="h-3.5 w-3.5" /> Collect
                          </button>
                        ) : (
                          <span className="text-xs text-stone-300">—</span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Rider totals footer */}
                <div className="grid grid-cols-3 px-4 py-2.5 text-sm border-t" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)' }}>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>Orders subtotal</div>
                    <div className="font-bold" style={{ color: '#1A237E' }}>L.E. {totalWithoutFees.toFixed(2)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>Delivery fees</div>
                    <div className="font-bold" style={{ color: '#311B92' }}>L.E. {totalFees.toFixed(2)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>Total collected</div>
                    <div className="font-bold" style={{ color: '#311B92' }}>L.E. {totalRevenue.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

