import { fetchDeliveryZones } from '@/lib/actions/settings';
import { DeliveryZoneManager } from '@/components/admin/DeliveryZoneManager';
import { BranchSettingsForm } from '@/components/admin/BranchSettingsForm';

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const zones = await fetchDeliveryZones();

  return (
    <div className="flex flex-col space-y-10 max-w-3xl">
      {/* Branch Info + Printer Labels */}
      <BranchSettingsForm />

      {/* Delivery Zones */}
      <div>
        <div className="mb-6" style={{ borderTop: '1.5px solid rgba(49,27,146,0.12)', paddingTop: 32 }}>
          <h2
            className="text-xl font-bold"
            style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}
          >
            Delivery Zones
          </h2>
          <p className="text-sm mt-1" style={{ color: 'rgba(26,35,126,0.6)' }}>
            Configure delivery zones and fees for each area.
          </p>
        </div>
        <DeliveryZoneManager initialZones={zones} />
      </div>
    </div>
  );
}
