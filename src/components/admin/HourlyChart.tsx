'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface HourlyChartProps {
  orders: any[];
}

export function HourlyChart({ orders }: HourlyChartProps) {
  // Build 24-hour buckets (only for hours that have data, trimmed)
  const raw = Array.from({ length: 24 }, (_, h) => {
    const hourOrders = orders.filter(
      o => new Date(o.created_at).getHours() === h
    );
    return {
      hour: `${h.toString().padStart(2, '0')}:00`,
      Orders: hourOrders.length,
      Revenue: parseFloat(
        hourOrders.reduce((s, o) => s + (o.total_price || 0), 0).toFixed(2)
      ),
    };
  });

  // Trim to only active range ± 1 hour
  const firstActive = raw.findIndex(r => r.Orders > 0);
  const lastActive = [...raw].reverse().findIndex(r => r.Orders > 0);

  const trimmed =
    firstActive === -1
      ? raw
      : raw.slice(
          Math.max(0, firstActive - 1),
          raw.length - Math.max(0, lastActive - 1)
        );

  if (orders.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>
        No order data for this shift.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={trimmed} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(49,27,146,0.1)" />
        <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#1A237E' }} />
        <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#1A237E' }} allowDecimals={false} />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 12, fill: '#1A237E' }}
          tickFormatter={v => `L.E. ${v}`}
        />
        <Tooltip
          contentStyle={{ fontSize: 13, borderRadius: 12, border: '1.5px solid rgba(49,27,146,0.18)', background: '#FFFFFF', color: '#1A237E' }}
          formatter={(value: any, name: any) =>
            String(name) === 'Revenue' ? [`L.E. ${value}`, name] : [value, name]
          }
        />
        <Legend wrapperStyle={{ fontSize: 13, fontWeight: 700, color: '#311B92' }} />
        <Bar yAxisId="left" dataKey="Orders" fill="#311B92" radius={[6, 6, 0, 0]} maxBarSize={48} />
        <Bar yAxisId="right" dataKey="Revenue" fill="#FFD54F" radius={[6, 6, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

