'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  is_active: boolean;
  created_at: string;
}

// Fetch all active zones (used on storefront)
export async function fetchDeliveryZones(): Promise<DeliveryZone[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('delivery_zones')
    .select('*')
    .order('fee', { ascending: true });
  if (error) return [];
  return (data as DeliveryZone[]) || [];
}

export async function createDeliveryZone(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('delivery_zones').insert({
    name: formData.get('name') as string,
    fee: parseFloat(formData.get('fee') as string) || 0,
    is_active: true,
  });
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/settings');
  return { success: true };
}

export async function updateDeliveryZone(id: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('delivery_zones').update({
    name: formData.get('name') as string,
    fee: parseFloat(formData.get('fee') as string) || 0,
  }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/settings');
  return { success: true };
}

export async function toggleDeliveryZone(id: string, value: boolean) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('delivery_zones').update({ is_active: value }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/settings');
  return { success: true };
}

export async function deleteDeliveryZone(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('delivery_zones').delete().eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/settings');
  return { success: true };
}

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export async function fetchDashboardStats() {
  const supabase = await createSupabaseServerClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [ordersResult, ridersResult] = await Promise.all([
    supabase
      .from('orders')
      .select('status, total_price')
      .gte('created_at', today.toISOString()),
    supabase
      .from('delivery_personnel')
      .select('current_status')
      .eq('is_active', true),
  ]);

  const orders = ordersResult.data || [];
  const riders = ridersResult.data || [];

  const delivered = orders.filter(o => o.status === 'delivered');
  const pending = orders.filter(o => o.status === 'pending');
  const revenue = delivered.reduce((s, o) => s + (o.total_price || 0), 0);
  const activeRiders = riders.filter(r => r.current_status === 'available' || r.current_status === 'busy').length;

  return {
    totalOrders: orders.length,
    revenue,
    pendingCount: pending.length,
    activeRiders,
  };
}
