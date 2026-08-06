'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface Addon {
  id: string;
  name: string;
  price: number;
  category_id: string | null; // null = global
  is_active: boolean;
  display_order: number;
  created_at: string;
}

// ── Fetch addons for a category (category-specific + global) ──────────────────
// Used client-side in CartDrawer to populate the AddonDropdown
export async function fetchAddonsForCategory(categoryId: string | null): Promise<Addon[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from('addons')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (categoryId) {
    // Return addons that are either global (null) OR match this category
    // Supabase doesn't support OR with null easily, so we fetch both and merge
    const [globalRes, categoryRes] = await Promise.all([
      supabase.from('addons').select('*').is('category_id', null).eq('is_active', true).order('display_order'),
      supabase.from('addons').select('*').eq('category_id', categoryId).eq('is_active', true).order('display_order'),
    ]);

    const global = (globalRes.data || []) as Addon[];
    const categorySpecific = (categoryRes.data || []) as Addon[];

    // Deduplicate by id (shouldn't happen, but safe)
    const seen = new Set<string>();
    const merged: Addon[] = [];
    for (const addon of [...global, ...categorySpecific]) {
      if (!seen.has(addon.id)) {
        seen.add(addon.id);
        merged.push(addon);
      }
    }
    return merged;
  } else {
    // No category — only return global addons
    const { data } = await supabase
      .from('addons')
      .select('*')
      .is('category_id', null)
      .eq('is_active', true)
      .order('display_order');
    return (data || []) as Addon[];
  }
}

// ── Fetch ALL addons (for admin management) ───────────────────────────────────
export async function fetchAllAddons(): Promise<Addon[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('addons')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) return [];
  return (data || []) as Addon[];
}

// ── Create ────────────────────────────────────────────────────────────────────
export async function createAddon(data: {
  name: string;
  price: number;
  category_id: string | null;
}) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('addons').insert({
    name: data.name.trim(),
    price: data.price,
    category_id: data.category_id || null,
    is_active: true,
  });
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/addons');
  return { success: true };
}

// ── Update ────────────────────────────────────────────────────────────────────
export async function updateAddon(id: string, data: {
  name: string;
  price: number;
  category_id: string | null;
  is_active: boolean;
}) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('addons').update({
    name: data.name.trim(),
    price: data.price,
    category_id: data.category_id || null,
    is_active: data.is_active,
  }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/addons');
  return { success: true };
}

// ── Delete ────────────────────────────────────────────────────────────────────
export async function deleteAddon(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('addons').delete().eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/addons');
  return { success: true };
}
