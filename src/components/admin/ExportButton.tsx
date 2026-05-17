'use client';

import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ExportButtonProps {
  orders: any[];
  shiftDate?: string;
}

function downloadCSV(data: string[][], filename: string) {
  const csv = data
    .map(row =>
      row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ExportButton({ orders, shiftDate }: ExportButtonProps) {
  const label = shiftDate || 'shift';

  const exportOrders = () => {
    const headers = [
      'Date', 'Order #', 'Customer', 'Phone', 'Address',
      'Items', 'Subtotal', 'Discount', 'Delivery Fee', 'Total',
      'Status', 'Rider',
    ];

    const rows = orders.map(o => [
      new Date(o.created_at).toLocaleString(),
      o.order_number,
      o.customer_name,
      o.customer_phone || '',
      o.address,
      (o.items || []).map((i: any) => `${i.qty}x ${i.name}`).join('; '),
      o.subtotal?.toFixed(2) ?? '',
      o.discount_total?.toFixed(2) ?? '',
      o.delivery_fee?.toFixed(2) ?? '',
      o.total_price?.toFixed(2) ?? '',
      o.status,
      o.delivery_personnel?.name || 'Unassigned',
    ]);

    downloadCSV([headers, ...rows], `spacca-orders-${label}.csv`);
  };

  const exportDeliveries = () => {
    const delivered = orders.filter(o => o.status === 'delivered');
    const byRider = delivered.reduce((acc: Record<string, { orders: number; revenue: number; fees: number }>, o) => {
      const name = o.delivery_personnel?.name || 'Unassigned';
      if (!acc[name]) acc[name] = { orders: 0, revenue: 0, fees: 0 };
      acc[name].orders++;
      acc[name].revenue += o.total_price || 0;
      acc[name].fees += o.delivery_fee || 0;
      return acc;
    }, {});

    const headers = ['Rider', 'Orders Completed', 'Total Revenue', 'Delivery Fees', 'Avg per Order'];
    const rows = Object.entries(byRider).map(([name, d]) => [
      name,
      d.orders.toString(),
      d.revenue.toFixed(2),
      d.fees.toFixed(2),
      (d.orders > 0 ? d.revenue / d.orders : 0).toFixed(2),
    ]);

    downloadCSV([headers, ...rows], `spacca-deliveries-${label}.csv`);
  };

  return (
    <div className="flex items-center gap-3">
      <Button variant="secondary" size="sm" onClick={exportOrders}>
        <Download className="h-4 w-4 mr-2" />
        Export Orders
      </Button>
      <Button variant="secondary" size="sm" onClick={exportDeliveries}>
        <Download className="h-4 w-4 mr-2" />
        Export Deliveries
      </Button>
    </div>
  );
}
