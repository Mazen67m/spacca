'use client';

import { TrendingUp, ShoppingBag, DollarSign, Truck } from 'lucide-react';

interface ReportKPIsProps {
  orders: any[];
}

export function ReportKPIs({ orders }: ReportKPIsProps) {
  const delivered = orders.filter(o => o.status === 'delivered');
  const totalRevenue = delivered.reduce((s, o) => s + (o.total_price || 0), 0);
  const deliveredCount = delivered.length;
  const avgOrderValue = deliveredCount > 0 ? totalRevenue / deliveredCount : 0;
  const totalDeliveryFees = delivered.reduce((s, o) => s + (o.delivery_fee || 0), 0);

  const kpis = [
    {
      label: 'Total Revenue',
      value: `L.E. ${totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: '#311B92',
      glow: 'rgba(49,27,146,0.08)',
    },
    {
      label: 'Orders Delivered',
      value: deliveredCount.toString(),
      icon: ShoppingBag,
      color: '#16A34A',
      glow: 'rgba(22,163,74,0.12)',
    },
    {
      label: 'Avg Order Value',
      value: `L.E. ${avgOrderValue.toFixed(2)}`,
      icon: TrendingUp,
      color: '#311B92',
      glow: 'rgba(49,27,146,0.08)',
    },
    {
      label: 'Delivery Fees',
      value: `L.E. ${totalDeliveryFees.toFixed(2)}`,
      icon: Truck,
      color: '#311B92',
      glow: 'rgba(49,27,146,0.08)',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div key={kpi.label} className="rounded-xl bg-white border p-5 shadow-sm" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold" style={{ color: '#1A237E' }}>{kpi.label}</span>
              <div className="rounded-lg p-2" style={{ background: kpi.glow }}>
                <Icon className="h-4 w-4" style={{ color: kpi.color }} />
              </div>
            </div>
            <div className="text-2xl font-bold" style={{ color: kpi.color, fontFamily: 'Fredoka One, sans-serif' }}>{kpi.value}</div>
          </div>
        );
      })}
    </div>
  );
}

