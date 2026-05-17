import { createSupabaseServerClient } from '@/lib/supabase/server';
import { fetchRiderOrderSummaries } from '@/lib/actions/riders';
import { DeliveryPersonnelList } from '@/components/admin/DeliveryPersonnelList';
import { RiderOrderSummaries } from '@/components/admin/RiderOrderSummaries';

export const revalidate = 0;

export default async function AdminDeliveriesPage() {
  const supabase = await createSupabaseServerClient();
  
  const [{ data: personnel, error }, summaries] = await Promise.all([
    supabase.from('delivery_personnel').select('*').order('name'),
    fetchRiderOrderSummaries(),
  ]);

  if (error) throw new Error(error.message);

  return (
    <div className="flex h-full flex-col space-y-8">
      {/* ── Rider Management ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">Delivery Personnel</h1>
            <p className="text-sm text-stone-500 mt-1">Manage riders and their current status</p>
          </div>
        </div>
        <DeliveryPersonnelList initialData={personnel || []} />
      </div>

      {/* ── Today's Rider Orders ── */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-stone-900">Today's Rider Orders</h2>
          <p className="text-sm text-stone-500 mt-1">
            View each rider's assigned orders, collect cash, and track delivery fees owed.
          </p>
        </div>
        <RiderOrderSummaries summaries={summaries} />
      </div>
    </div>
  );
}
