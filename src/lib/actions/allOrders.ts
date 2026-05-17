'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function fetchAllOrders(options?: {
  status?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
}): Promise<any[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from('orders')
    .select(`
      *,
      delivery_personnel:delivery_personnel_id(name, phone)
    `)
    .order('created_at', { ascending: false })
    .limit(options?.limit || 200);

  if (options?.status && options.status !== 'all') {
    query = query.eq('status', options.status);
  }
  if (options?.dateFrom) {
    query = query.gte('created_at', options.dateFrom);
  }
  if (options?.dateTo) {
    // add 1 day so the end date is inclusive
    const d = new Date(options.dateTo);
    d.setDate(d.getDate() + 1);
    query = query.lt('created_at', d.toISOString());
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}
