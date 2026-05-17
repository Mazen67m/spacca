import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ProductTable } from '@/components/admin/ProductTable';

export const revalidate = 0;

export default async function AdminProductsPage() {
  const supabase = await createSupabaseServerClient();
  
  const { data: menuItems, error: itemsError } = await supabase
    .from('menu_items')
    .select(`
      *,
      category:categories(id, name),
      images:product_images(image_url, is_primary)
    `)
    .order('created_at', { ascending: false });

  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)
    .order('name');

  if (itemsError) throw new Error(itemsError.message);
  if (catError) throw new Error(catError.message);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Products</h1>
          <p className="text-sm text-stone-500 mt-1">Manage your menu items, pricing, and availability</p>
        </div>
      </div>

      <ProductTable items={menuItems || []} categories={categories || []} />
    </div>
  );
}
