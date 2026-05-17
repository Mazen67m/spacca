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
      <div className="flex h-64 items-center justify-center text-stone-400 text-sm">
        No order data for this shift.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={trimmed} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
        <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#78716c' }} />
        <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#78716c' }} allowDecimals={false} />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 12, fill: '#78716c' }}
          tickFormatter={v => `$${v}`}
        />
        <Tooltip
          contentStyle={{ fontSize: 13, borderRadius: 8, border: '1px solid #e7e5e4' }}
          formatter={(value: any, name: any) =>
            String(name) === 'Revenue' ? [`$${value}`, name] : [value, name]
          }
        />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Bar yAxisId="left" dataKey="Orders" fill="#e32322" radius={[4, 4, 0, 0]} maxBarSize={48} />
        <Bar yAxisId="right" dataKey="Revenue" fill="#009246" radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}
