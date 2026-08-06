'use client';

interface DeliveryBreakdownTableProps {
  orders: any[];
}

export function DeliveryBreakdownTable({ orders }: DeliveryBreakdownTableProps) {
  const delivered = orders.filter(o => o.status === 'delivered');

  // Group by rider name
  const byRider = delivered.reduce((acc: Record<string, { orders: number; revenue: number; fees: number }>, o) => {
    const name = o.delivery_personnel?.name || 'Unassigned (Pickup)';
    if (!acc[name]) acc[name] = { orders: 0, revenue: 0, fees: 0 };
    acc[name].orders++;
    acc[name].revenue += o.total_price || 0;
    acc[name].fees += o.delivery_fee || 0;
    return acc;
  }, {});

  const rows = Object.entries(byRider).sort((a, b) => b[1].orders - a[1].orders);

  if (rows.length === 0) {
    return (
      <div className="p-8 text-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>
        No delivered orders in this shift yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wider border-b" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)', color: '#311B92' }}>
          <tr>
            <th className="px-6 py-4 font-bold">Rider</th>
            <th className="px-6 py-4 font-bold">Orders Completed</th>
            <th className="px-6 py-4 font-bold">Total Revenue</th>
            <th className="px-6 py-4 font-bold">Delivery Fees</th>
            <th className="px-6 py-4 font-bold">Avg per Order</th>
          </tr>
        </thead>
        <tbody className="divide-y bg-white" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
          {rows.map(([name, data]) => (
            <tr key={name} className="hover:bg-[rgba(49,27,146,0.03)] transition-colors">
              <td className="px-6 py-4 font-bold" style={{ color: '#1A237E' }}>{name}</td>
              <td className="px-6 py-4 font-bold" style={{ color: '#311B92' }}>{data.orders}</td>
              <td className="px-6 py-4 font-bold" style={{ color: '#311B92' }}>L.E. {data.revenue.toFixed(2)}</td>
              <td className="px-6 py-4 font-semibold" style={{ color: '#1A237E' }}>L.E. {data.fees.toFixed(2)}</td>
              <td className="px-6 py-4 font-semibold" style={{ color: 'rgba(26,35,126,0.7)' }}>
                L.E. {data.orders > 0 ? (data.revenue / data.orders).toFixed(2) : '0.00'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

