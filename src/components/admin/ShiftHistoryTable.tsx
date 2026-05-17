import Link from 'next/link';
import type { Shift } from '@/types';

interface ShiftHistoryTableProps {
  shifts: Shift[];
}

function formatDuration(startedAt: string, endedAt: string | null): string {
  if (!endedAt) return '—';
  const diffMs = new Date(endedAt).getTime() - new Date(startedAt).getTime();
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hrs}h ${mins}m`;
}

export function ShiftHistoryTable({ shifts }: ShiftHistoryTableProps) {
  if (shifts.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-stone-400 shadow-sm">
        No past shifts yet. Once you end a shift, it will appear here.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-stone-200 px-6 py-4">
        <h2 className="font-semibold text-stone-900">Shift History</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-stone-600">
          <thead className="bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500 border-b border-stone-200">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Started</th>
              <th className="px-6 py-4">Ended</th>
              <th className="px-6 py-4">Duration</th>
              <th className="px-6 py-4">Opening $</th>
              <th className="px-6 py-4">Closing $</th>
              <th className="px-6 py-4">Started By</th>
              <th className="px-6 py-4">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 bg-white">
            {shifts.map((shift) => (
              <tr key={shift.id} className="hover:bg-stone-50 transition-colors">
                <td className="px-6 py-4 font-medium text-stone-900">
                  {new Date(shift.shift_date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                </td>
                <td className="px-6 py-4">
                  {new Date(shift.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-6 py-4">
                  {shift.ended_at
                    ? new Date(shift.ended_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '—'}
                </td>
                <td className="px-6 py-4 font-mono text-xs">
                  {formatDuration(shift.started_at, shift.ended_at)}
                </td>
                <td className="px-6 py-4">${shift.opening_cash.toFixed(2)}</td>
                <td className="px-6 py-4">
                  {shift.closing_cash != null ? `$${shift.closing_cash.toFixed(2)}` : '—'}
                </td>
                <td className="px-6 py-4 text-xs text-stone-500">{shift.started_by || '—'}</td>
                <td className="px-6 py-4">
                  <Link
                    href={`/admin/reports?shiftId=${shift.id}`}
                    className="text-brand-secondary font-medium hover:text-brand-primary transition-colors text-xs"
                  >
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
