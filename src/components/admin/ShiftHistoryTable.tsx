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
      <div className="rounded-xl border bg-white p-8 text-center text-xs font-semibold shadow-sm" style={{ borderColor: 'rgba(49,27,146,0.15)', color: 'rgba(26,35,126,0.5)' }}>
        No past shifts yet. Once you end a shift, it will appear here.
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white shadow-sm overflow-hidden" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
      <div className="border-b px-6 py-4" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
        <h2 className="font-bold text-lg" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>Shift History</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider border-b" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)', color: '#311B92' }}>
            <tr>
              <th className="px-6 py-4 font-bold">Date</th>
              <th className="px-6 py-4 font-bold">Started</th>
              <th className="px-6 py-4 font-bold">Ended</th>
              <th className="px-6 py-4 font-bold">Duration</th>
              <th className="px-6 py-4 font-bold">Opening L.E.</th>
              <th className="px-6 py-4 font-bold">Closing L.E.</th>
              <th className="px-6 py-4 font-bold">Started By</th>
              <th className="px-6 py-4 font-bold">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y bg-white" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
            {shifts.map((shift) => (
              <tr key={shift.id} className="hover:bg-[rgba(49,27,146,0.03)] transition-colors">
                <td className="px-6 py-4 font-bold" style={{ color: '#1A237E' }}>
                  {new Date(shift.shift_date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                </td>
                <td className="px-6 py-4 font-medium" style={{ color: 'rgba(26,35,126,0.7)' }}>
                  {new Date(shift.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-6 py-4 font-medium" style={{ color: 'rgba(26,35,126,0.7)' }}>
                  {shift.ended_at
                    ? new Date(shift.ended_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '—'}
                </td>
                <td className="px-6 py-4 font-mono text-xs font-bold" style={{ color: '#311B92' }}>
                  {formatDuration(shift.started_at, shift.ended_at)}
                </td>
                <td className="px-6 py-4 font-bold" style={{ color: '#311B92' }}>L.E. {shift.opening_cash.toFixed(2)}</td>
                <td className="px-6 py-4 font-bold" style={{ color: '#311B92' }}>
                  {shift.closing_cash != null ? `L.E. ${shift.closing_cash.toFixed(2)}` : '—'}
                </td>
                <td className="px-6 py-4 text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>{shift.started_by || '—'}</td>
                <td className="px-6 py-4">
                  <Link
                    href={`/admin/reports?shiftId=${shift.id}`}
                    className="font-bold transition-colors text-xs hover:underline"
                    style={{ color: '#E53935' }}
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

