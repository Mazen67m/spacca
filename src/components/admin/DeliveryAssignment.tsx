'use client';

import * as React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { assignDelivery } from '@/lib/actions/orders';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  orderId: string | null;
}

export function DeliveryAssignment({ isOpen, onClose, orderId }: Props) {
  const [riders, setRiders] = React.useState<any[]>([]);
  const [selectedRider, setSelectedRider] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      const fetchRiders = async () => {
        const supabase = createSupabaseBrowserClient();
        const { data: riderData } = await supabase
          .from('delivery_personnel')
          .select('*')
          .eq('is_active', true)
          .neq('current_status', 'offline')
          .order('name');

        if (!riderData) { setRiders([]); return; }

        const { data: orderData } = await supabase
          .from('orders')
          .select('delivery_personnel_id')
          .in('status', ['out_for_delivery', 'ready', 'preparing', 'confirmed'])
          .not('delivery_personnel_id', 'is', null);

        const orderCounts: Record<string, number> = {};
        (orderData || []).forEach((o: any) => {
          if (o.delivery_personnel_id) {
            orderCounts[o.delivery_personnel_id] = (orderCounts[o.delivery_personnel_id] || 0) + 1;
          }
        });

        setRiders(riderData.map((r: any) => ({ ...r, activeOrders: orderCounts[r.id] || 0 })));
      };
      fetchRiders();
    } else {
      setSelectedRider(null);
    }
  }, [isOpen]);

  const handleAssign = async () => {
    if (!orderId || !selectedRider) return;
    setIsLoading(true);
    try {
      const res = await assignDelivery(orderId, selectedRider);
      if (!res.success) throw new Error(res.error);
      toast.success('Rider assigned successfully');
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Delivery Rider">
      <div className="space-y-4">
        <p className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>Riders can carry multiple orders simultaneously.</p>
        {riders.length === 0 ? (
          <div className="rounded-xl p-4 text-sm font-semibold border" style={{ background: '#FFD54F', color: '#311B92', borderColor: '#FFC107' }}>
            No active riders found. Go to the Deliveries page and make sure riders are active and not set to Offline.
          </div>
        ) : (
          <div className="grid gap-2">
            {riders.map((rider) => (
              <label
                key={rider.id}
                className="flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 transition-colors"
                style={{
                  background: selectedRider === rider.id ? 'rgba(49,27,146,0.08)' : '#FFFFFF',
                  borderColor: selectedRider === rider.id ? '#311B92' : 'rgba(49,27,146,0.18)',
                }}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="rider"
                    value={rider.id}
                    checked={selectedRider === rider.id}
                    onChange={(e) => setSelectedRider(e.target.value)}
                    className="h-4 w-4"
                    style={{ accentColor: '#311B92' }}
                  />
                  <div>
                    <span className="font-bold text-sm" style={{ color: '#311B92' }}>{rider.name}</span>
                    <span className={`ml-2 text-xs font-semibold ${
                      rider.current_status === 'busy' ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      • {rider.current_status === 'busy' ? 'On delivery' : 'Available'}
                    </span>
                  </div>
                </div>
                {rider.activeOrders > 0 && (
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: '#FFD54F', color: '#311B92' }}>
                    {rider.activeOrders} active order{rider.activeOrders > 1 ? 's' : ''}
                  </span>
                )}
              </label>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button onClick={handleAssign} disabled={!selectedRider || isLoading} isLoading={isLoading}>
            Assign Delivery
          </Button>
        </div>
      </div>
    </Modal>
  );
}

