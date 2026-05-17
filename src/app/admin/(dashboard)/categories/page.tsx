import { createSupabaseServerClient } from '@/lib/supabase/server';
import { CategoryList } from '@/components/admin/CategoryList';

export const revalidate = 0;

export default async function AdminCategoriesPage() {
  const supabase = await createSupabaseServerClient();
  
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*, menu_items(id)')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Categories</h1>
          <p className="text-sm text-stone-500 mt-1">Manage your menu categories and their display order</p>
        </div>
      </div>

      <CategoryList initialCategories={categories || []} />
    </div>
  );
}
