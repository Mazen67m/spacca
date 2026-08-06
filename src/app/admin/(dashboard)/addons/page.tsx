import { createSupabaseServerClient } from '@/lib/supabase/server';
import { fetchAllAddons } from '@/lib/actions/addons';
import { AddonManager } from '@/components/admin/AddonManager';

export const revalidate = 0;

export default async function AdminAddonsPage() {
  const supabase = await createSupabaseServerClient();

  const [addons, { data: categories }] = await Promise.all([
    fetchAllAddons(),
    supabase
      .from('categories')
      .select('id, name, slug, display_order, is_active, created_at')
      .eq('is_active', true)
      .order('name'),
  ]);

  return (
    <div className="flex h-full flex-col space-y-6">
      <AddonManager
        initialAddons={addons}
        categories={categories || []}
      />
    </div>
  );
}
