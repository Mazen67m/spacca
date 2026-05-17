'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createDeliveryPerson(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  
  const { error } = await supabase.from('delivery_personnel').insert({
    name: formData.get('name') as string,
    phone: formData.get('phone') as string || null,
    email: formData.get('email') as string || null,
    is_active: formData.get('is_active') === 'true',
    current_status: 'available',
  });

  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/deliveries');
  return { success: true };
}

export async function updateDeliveryPerson(id: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  
  const { error } = await supabase.from('delivery_personnel').update({
    name: formData.get('name') as string,
    phone: formData.get('phone') as string || null,
    email: formData.get('email') as string || null,
    is_active: formData.get('is_active') === 'true',
  }).eq('id', id);

  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/deliveries');
  return { success: true };
}

export async function deleteDeliveryPerson(id: string) {
  const supabase = await createSupabaseServerClient();
  // Check if they have active orders first (simplified here)
  const { error } = await supabase.from('delivery_personnel').delete().eq('id', id);
  
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/deliveries');
  return { success: true };
}

export async function setDeliveryPersonStatus(id: string, status: 'available' | 'busy' | 'offline') {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('delivery_personnel').update({ current_status: status }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/deliveries');
  return { success: true };
}
