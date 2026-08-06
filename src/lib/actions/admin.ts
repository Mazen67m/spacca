'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// --- MENU ITEMS (PRODUCTS) ---

export async function createMenuItem(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  
  const name = formData.get('name') as string;
  const slug = name.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]+/g, '');
  const base_price = parseFloat(formData.get('base_price') as string);
  const category_id = formData.get('category_id') as string;

  // Parse options JSONB (variations + add-ons)
  let options: any = null;
  const optionsJson = formData.get('options') as string | null;
  if (optionsJson) {
    try { options = JSON.parse(optionsJson); } catch (_) { options = null; }
  }

  const itemData = {
    name,
    slug,
    category_id,
    description: formData.get('description') as string || null,
    ingredients: formData.get('ingredients') as string || null,
    allergens: formData.get('allergens') as string || null,
    calories: formData.get('calories') ? parseInt(formData.get('calories') as string) : null,
    preparation_time: formData.get('preparation_time') ? parseInt(formData.get('preparation_time') as string) : null,
    base_price,
    discount_percentage: parseInt(formData.get('discount_percentage') as string) || 0,
    is_available: formData.get('is_available') === 'true',
    is_featured: formData.get('is_featured') === 'true',
    featured_until: formData.get('featured_until') as string || null,
    options,
  };

  const { data: item, error: itemError } = await supabase
    .from('menu_items')
    .insert(itemData)
    .select('id')
    .single();

  if (itemError) return { success: false, error: itemError.message };

  // Handle Images (URLs passed as JSON array string)
  const imagesJson = formData.get('images') as string;
  if (imagesJson) {
    try {
      const urls: string[] = JSON.parse(imagesJson);
      if (urls.length > 0) {
        const imageRecords = urls.map((url, idx) => ({
          menu_item_id: item.id,
          image_url: url,
          is_primary: idx === 0,
          display_order: idx
        }));
        await supabase.from('product_images').insert(imageRecords);
      }
    } catch(e) {}
  }

  revalidatePath('/admin/products');
  revalidatePath('/');
  return { success: true };
}

export async function updateMenuItem(id: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  
  const name = formData.get('name') as string;
  const base_price = parseFloat(formData.get('base_price') as string);
  const category_id = formData.get('category_id') as string;

  // Parse options JSONB (variations + add-ons)
  let options: any = null;
  const optionsJson = formData.get('options') as string | null;
  if (optionsJson) {
    try { options = JSON.parse(optionsJson); } catch (_) { options = null; }
  }

  const itemData = {
    name,
    category_id,
    description: formData.get('description') as string || null,
    ingredients: formData.get('ingredients') as string || null,
    allergens: formData.get('allergens') as string || null,
    calories: formData.get('calories') ? parseInt(formData.get('calories') as string) : null,
    preparation_time: formData.get('preparation_time') ? parseInt(formData.get('preparation_time') as string) : null,
    base_price,
    discount_percentage: parseInt(formData.get('discount_percentage') as string) || 0,
    is_available: formData.get('is_available') === 'true',
    is_featured: formData.get('is_featured') === 'true',
    featured_until: formData.get('featured_until') as string || null,
    options,
  };

  const { error } = await supabase
    .from('menu_items')
    .update(itemData)
    .eq('id', id);

  if (error) return { success: false, error: error.message };

  // Handle Images updates (simple replace all for now)
  const imagesJson = formData.get('images') as string;
  if (imagesJson) {
    try {
      const urls: string[] = JSON.parse(imagesJson);
      // Delete old
      await supabase.from('product_images').delete().eq('menu_item_id', id);
      // Insert new
      if (urls.length > 0) {
        const imageRecords = urls.map((url, idx) => ({
          menu_item_id: id,
          image_url: url,
          is_primary: idx === 0,
          display_order: idx
        }));
        await supabase.from('product_images').insert(imageRecords);
      }
    } catch(e) {}
  }

  revalidatePath('/admin/products');
  revalidatePath('/');
  return { success: true };
}

export async function toggleMenuItemAvailability(id: string, value: boolean) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('menu_items').update({ is_available: value }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/products');
  revalidatePath('/');
  return { success: true };
}

export async function deleteMenuItem(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('menu_items').delete().eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/products');
  revalidatePath('/');
  return { success: true };
}

// --- CATEGORIES ---

export async function createCategory(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const name = formData.get('name') as string;
  const slug = name.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]+/g, '');
  
  const { error } = await supabase.from('categories').insert({
    name,
    slug,
    description: formData.get('description') as string || null,
    image_url: formData.get('image_url') as string || null,
    is_active: formData.get('is_active') === 'true',
  });

  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return { success: true };
}

export async function updateCategory(id: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('categories').update({
    name: formData.get('name') as string,
    slug: formData.get('slug') as string, // admin can edit slug
    description: formData.get('description') as string || null,
    image_url: formData.get('image_url') as string || null,
    is_active: formData.get('is_active') === 'true',
  }).eq('id', id);

  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return { success: true };
}

export async function toggleCategoryActive(id: string, value: boolean) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('categories').update({ is_active: value }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return { success: true };
}

export async function deleteCategory(id: string) {
  const supabase = await createSupabaseServerClient();
  // Instead of hard delete, just deactivate to avoid breaking old orders
  const { error } = await supabase.from('categories').update({ is_active: false }).eq('id', id);
  if (error) return { success: false, error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return { success: true };
}
