'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { Shift } from '@/types';

export async function startShift(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  // Guard: check if a shift is already active
  const { data: existing } = await supabase
    .from('shifts')
    .select('id')
    .eq('is_active', true)
    .maybeSingle();

  if (existing) {
    return { success: false, error: 'A shift is already active. Please end the current shift first.' };
  }

  const { data: { user } } = await supabase.auth.getUser();

  const openingCash = parseFloat(formData.get('opening_cash') as string) || 0;
  const notes = (formData.get('notes') as string) || null;

  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  const { error } = await supabase.from('shifts').insert({
    shift_date: today,
    started_at: new Date().toISOString(),
    started_by: user?.email || 'admin',
    opening_cash: openingCash,
    notes,
    is_active: true,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin');
  revalidatePath('/admin/shifts');
  return { success: true };
}

export async function endShift(
  shiftId: string,
  formData: FormData
): Promise<{ success: boolean; error?: string; undeliveredCount?: number }> {
  const supabase = await createSupabaseServerClient();

  // Guard: check for undelivered orders
  const { count: undeliveredCount } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .eq('shift_id', shiftId)
    .in('status', ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery']);

  const closingCash = parseFloat(formData.get('closing_cash') as string) || 0;
  const endNotes = (formData.get('end_notes') as string) || null;
  const forceEnd = formData.get('force_end') === 'true';

  if (!forceEnd && undeliveredCount && undeliveredCount > 0) {
    return { success: false, error: 'undelivered', undeliveredCount };
  }

  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from('shifts').update({
    ended_at: new Date().toISOString(),
    ended_by: user?.email || 'admin',
    closing_cash: closingCash,
    notes: endNotes,
    is_active: false,
  }).eq('id', shiftId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin');
  revalidatePath('/admin/shifts');
  revalidatePath('/admin/reports');
  return { success: true };
}

export async function fetchActiveShift(): Promise<Shift | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('shifts')
    .select('*')
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) return null;
  return data as Shift;
}

export async function fetchShiftHistory(limit = 30): Promise<Shift[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('shifts')
    .select('*')
    .eq('is_active', false)
    .order('shift_date', { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data as Shift[]) || [];
}

export async function fetchShiftOrders(shiftId: string): Promise<any[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      delivery_personnel:delivery_personnel_id(name)
    `)
    .eq('shift_id', shiftId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchActiveShiftOrderStats(shiftId: string): Promise<{ count: number; revenue: number }> {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from('orders')
    .select('total_price, status')
    .eq('shift_id', shiftId);

  if (!data) return { count: 0, revenue: 0 };

  const delivered = data.filter(o => o.status === 'delivered');
  return {
    count: data.length,
    revenue: delivered.reduce((s, o) => s + (o.total_price || 0), 0),
  };
}
