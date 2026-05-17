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
      <div className="p-8 text-center text-stone-400 text-sm">
        No delivered orders in this shift yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-stone-600">
        <thead className="bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500 border-b border-stone-200">
          <tr>
            <th className="px-6 py-4">Rider</th>
            <th className="px-6 py-4">Orders Completed</th>
            <th className="px-6 py-4">Total Revenue</th>
            <th className="px-6 py-4">Delivery Fees</th>
            <th className="px-6 py-4">Avg per Order</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 bg-white">
          {rows.map(([name, data]) => (
            <tr key={name} className="hover:bg-stone-50 transition-colors">
              <td className="px-6 py-4 font-medium text-stone-900">{name}</td>
              <td className="px-6 py-4">{data.orders}</td>
              <td className="px-6 py-4 font-semibold text-brand-primary">${data.revenue.toFixed(2)}</td>
              <td className="px-6 py-4">${data.fees.toFixed(2)}</td>
              <td className="px-6 py-4 text-stone-500">
                ${data.orders > 0 ? (data.revenue / data.orders).toFixed(2) : '0.00'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
