import { fetchShiftOrders, fetchShiftHistory } from '@/lib/actions/shifts';
import { ReportKPIs } from '@/components/admin/ReportKPIs';
import { HourlyChart } from '@/components/admin/HourlyChart';
import { DeliveryBreakdownTable } from '@/components/admin/DeliveryBreakdownTable';
import { ExportButton } from '@/components/admin/ExportButton';
import Link from 'next/link';
import { ChevronLeft, BarChart2 } from 'lucide-react';

export const revalidate = 0;

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ shiftId?: string }>;
}) {
  const { shiftId } = await searchParams;

  // Get most recent completed shift if none specified
  const pastShifts = await fetchShiftHistory(30);

  const targetShiftId = shiftId || pastShifts[0]?.id;
  const targetShift = pastShifts.find(s => s.id === targetShiftId) || pastShifts[0];

  if (!targetShift) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
        <BarChart2 className="h-16 w-16 text-stone-300" />
        <h1 className="text-2xl font-bold text-stone-900">No Reports Yet</h1>
        <p className="text-stone-500">
          Reports are generated after you end a shift. Start and end a shift to see your first report.
        </p>
        <Link href="/admin/shifts" className="text-brand-secondary font-medium hover:text-brand-primary">
          Go to Shifts →
        </Link>
      </div>
    );
  }

  const orders = await fetchShiftOrders(targetShift.id);

  const shiftDate = new Date(targetShift.shift_date).toLocaleDateString([], {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="flex flex-col space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/admin/shifts" className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-800 mb-2">
            <ChevronLeft className="h-4 w-4" /> Back to Shifts
          </Link>
          <h1 className="text-2xl font-bold text-stone-900">Shift Report</h1>
          <p className="text-sm text-stone-500 mt-1">{shiftDate}</p>
        </div>
        <ExportButton orders={orders} shiftDate={targetShift.shift_date} />
      </div>

      {/* Shift selector for past shifts */}
      {pastShifts.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {pastShifts.slice(0, 7).map(s => (
            <Link
              key={s.id}
              href={`/admin/reports?shiftId=${s.id}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                s.id === targetShift.id
                  ? 'border-brand-primary bg-brand-primary text-white'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-brand-primary hover:text-brand-primary'
              }`}
            >
              {new Date(s.shift_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </Link>
          ))}
        </div>
      )}

      {/* KPI Cards */}
      <ReportKPIs orders={orders} />

      {/* Hourly Chart */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-stone-900 mb-4">Orders & Revenue by Hour</h2>
        <HourlyChart orders={orders} />
      </div>

      {/* Delivery Breakdown */}
      <div className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200">
          <h2 className="font-semibold text-stone-900">Delivery Breakdown by Rider</h2>
        </div>
        <DeliveryBreakdownTable orders={orders} />
      </div>

      {/* Shift Summary Footer */}
      {(targetShift.opening_cash != null || targetShift.closing_cash != null) && (
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6">
          <h2 className="font-semibold text-stone-900 mb-4">Cash Reconciliation</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-stone-500 mb-1">Opening Cash</div>
              <div className="text-xl font-bold text-stone-900">L.E. {targetShift.opening_cash.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs text-stone-500 mb-1">Closing Cash</div>
              <div className="text-xl font-bold text-stone-900">
                {targetShift.closing_cash != null ? `L.E. ${targetShift.closing_cash.toFixed(2)}` : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500 mb-1">Started By</div>
              <div className="text-sm font-medium text-stone-700">{targetShift.started_by || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-stone-500 mb-1">Ended By</div>
              <div className="text-sm font-medium text-stone-700">{targetShift.ended_by || '—'}</div>
            </div>
          </div>
          {targetShift.notes && (
            <div className="mt-4 text-sm text-stone-600 italic">Notes: {targetShift.notes}</div>
          )}
        </div>
      )}
    </div>
  );
}
