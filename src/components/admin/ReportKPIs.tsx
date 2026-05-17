'use client';

import { TrendingUp, ShoppingBag, DollarSign, Truck } from 'lucide-react';

interface ReportKPIsProps {
  orders: any[];
}

export function ReportKPIs({ orders }: ReportKPIsProps) {
  const delivered = orders.filter(o => o.status === 'delivered');
  const cancelled = orders.filter(o => o.status === 'cancelled');

  const totalRevenue = delivered.reduce((s, o) => s + (o.total_price || 0), 0);
  const deliveredCount = delivered.length;
  const avgOrderValue = deliveredCount > 0 ? totalRevenue / deliveredCount : 0;
  const totalDeliveryFees = delivered.reduce((s, o) => s + (o.delivery_fee || 0), 0);

  const kpis = [
    {
      label: 'Total Revenue',
      value: `$${totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-brand-primary',
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
    },
    {
      label: 'Orders Delivered',
      value: deliveredCount.toString(),
      icon: ShoppingBag,
      color: 'text-brand-secondary',
      bg: 'bg-green-50',
      iconBg: 'bg-green-100',
    },
    {
      label: 'Avg Order Value',
      value: `$${avgOrderValue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
    },
    {
      label: 'Delivery Fees',
      value: `$${totalDeliveryFees.toFixed(2)}`,
      icon: Truck,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      iconBg: 'bg-purple-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div key={kpi.label} className={`rounded-2xl ${kpi.bg} border border-stone-200 p-5`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-stone-600">{kpi.label}</span>
              <div className={`rounded-lg ${kpi.iconBg} p-2`}>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
            </div>
            <div className={`text-3xl font-bold ${kpi.color}`}>{kpi.value}</div>
          </div>
        );
      })}
    </div>
  );
}
