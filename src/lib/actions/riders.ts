'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface RiderOrderSummary {
  rider: {
    id: string;
    name: string;
    phone: string;
    current_status: string;
  };
  orders: {
    id: string;
    order_number: string;
    customer_name: string;
    address: string;
    total_price: number;
    delivery_fee: number;
    status: string;
    payment_status: string;
    created_at: string;
  }[];
  totalOrders: number;
  totalRevenue: number;
  totalFees: number;
  collectedCount: number;
  pendingCollectionCount: number;
}

export async function fetchRiderOrderSummaries(): Promise<RiderOrderSummary[]> {
  const supabase = await createSupabaseServerClient();

  // Get all active riders
  const { data: riders } = await supabase
    .from('delivery_personnel')
    .select('id, name, phone, current_status')
    .eq('is_active', true)
    .order('name');

  if (!riders || riders.length === 0) return [];

  // Get all non-cancelled, non-pending orders assigned to riders today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_number, customer_name, address, total_price, delivery_fee, status, payment_status, created_at, delivery_personnel_id')
    .not('delivery_personnel_id', 'is', null)
    .gte('created_at', today.toISOString())
    .not('status', 'in', '("cancelled","pending")');

  const ordersByRider: Record<string, NonNullable<typeof orders>> = {};
  (orders || []).forEach(o => {
    if (!ordersByRider[o.delivery_personnel_id]) ordersByRider[o.delivery_personnel_id] = [];
    ordersByRider[o.delivery_personnel_id].push(o);
  });

  return riders.map(rider => {
    const riderOrders = ordersByRider[rider.id] || [];
    const delivered = riderOrders.filter(o => o.status === 'delivered' || o.status === 'out_for_delivery');
    return {
      rider,
      orders: riderOrders,
      totalOrders: riderOrders.length,
      totalRevenue: delivered.reduce((s, o) => s + (o.total_price || 0), 0),
      totalFees: riderOrders.reduce((s, o) => s + (o.delivery_fee || 0), 0),
      collectedCount: riderOrders.filter(o => o.payment_status === 'paid').length,
      pendingCollectionCount: riderOrders.filter(o => o.payment_status !== 'paid' && (o.status === 'delivered' || o.status === 'out_for_delivery')).length,
    };
  });
}
