import { fetchActiveShift, fetchShiftHistory, fetchActiveShiftOrderStats } from '@/lib/actions/shifts';
import { ShiftControls } from '@/components/admin/ShiftControls';
import { ShiftHistoryTable } from '@/components/admin/ShiftHistoryTable';

export const revalidate = 0;

export default async function ShiftsPage() {
  const [activeShift, pastShifts] = await Promise.all([
    fetchActiveShift(),
    fetchShiftHistory(30),
  ]);

  const orderStats = activeShift
    ? await fetchActiveShiftOrderStats(activeShift.id)
    : undefined;

  return (
    <div className="flex flex-col space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Shift Management</h1>
        <p className="text-sm text-stone-500 mt-1">Open and close business shifts. Orders require an active shift.</p>
      </div>

      <ShiftControls activeShift={activeShift} orderStats={orderStats} />
      <ShiftHistoryTable shifts={pastShifts} />
    </div>
  );
}
