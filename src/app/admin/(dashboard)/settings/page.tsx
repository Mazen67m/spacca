import { fetchDeliveryZones } from '@/lib/actions/settings';
import { DeliveryZoneManager } from '@/components/admin/DeliveryZoneManager';

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const zones = await fetchDeliveryZones();

  return (
    <div className="flex flex-col space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Settings</h1>
        <p className="text-sm text-stone-500 mt-1">Configure delivery zones, fees, and restaurant preferences.</p>
      </div>

      <DeliveryZoneManager initialZones={zones} />
    </div>
  );
}

