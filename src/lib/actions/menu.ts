'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { CategoryWithItems, MenuItemWithImages } from '@/types';

export async function fetchMenu(): Promise<CategoryWithItems[]> {
  const supabase = await createSupabaseServerClient();

  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (catError) throw new Error(`Failed to fetch categories: ${catError.message}`);

  const { data: items, error: itemError } = await supabase
    .from('menu_items')
    .select(`
      *,
      images:product_images(*)
    `)
    .eq('is_available', true)
    .order('display_order', { ascending: true });

  if (itemError) throw new Error(`Failed to fetch menu items: ${itemError.message}`);

  const menu: CategoryWithItems[] = (categories || []).map((cat) => ({
    ...cat,
    items: ((items as any[]) || [])
      .filter((item) => item.category_id === cat.id)
      .map((item) => ({
        ...item,
        images: item.images || [],
      })),
  }));

  return menu;
}

export async function fetchFeaturedItems(): Promise<MenuItemWithImages[]> {
  const supabase = await createSupabaseServerClient();

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('menu_items')
    .select(`
      *,
      images:product_images(*)
    `)
    .eq('is_featured', true)
    .eq('is_available', true)
    // Show items that either have no expiry OR haven't expired yet
    .or(`featured_until.is.null,featured_until.gte.${now}`)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch featured items: ${error.message}`);

  return ((data as any[]) || []).map((item) => ({
    ...item,
    images: item.images || [],
  }));
}

export async function fetchMenuItem(slug: string): Promise<MenuItemWithImages | null> {
  if (!slug || typeof slug !== 'string') {
    throw new Error('Invalid slug.');
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('menu_items')
    .select(`
      *,
      images:product_images(*),
      category:categories(name, slug)
    `)
    .eq('slug', slug)
    .eq('is_available', true)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch menu item: ${error.message}`);
  }

  if (!data) return null;

  return {
    ...data,
    images: data.images || [],
  };
}
