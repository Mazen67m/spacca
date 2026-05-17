import { ShoppingBag, DollarSign, Clock, Bike } from 'lucide-react';

interface DashboardStatsProps {
  totalOrders: number;
  revenue: number;
  pendingCount: number;
  activeRiders: number;
}

export function DashboardStats({ totalOrders, revenue, pendingCount, activeRiders }: DashboardStatsProps) {
  const stats = [
    {
      label: "Today's Orders",
      value: totalOrders.toString(),
      icon: ShoppingBag,
      color: 'text-brand-secondary',
      bg: 'bg-green-50',
      iconBg: 'bg-green-100',
    },
    {
      label: "Today's Revenue",
      value: `$${revenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-brand-primary',
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
    },
    {
      label: 'Pending Orders',
      value: pendingCount.toString(),
      icon: Clock,
      color: pendingCount > 0 ? 'text-amber-600' : 'text-stone-500',
      bg: pendingCount > 0 ? 'bg-amber-50' : 'bg-stone-50',
      iconBg: pendingCount > 0 ? 'bg-amber-100' : 'bg-stone-100',
    },
    {
      label: 'Active Riders',
      value: activeRiders.toString(),
      icon: Bike,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className={`rounded-xl ${stat.bg} border border-stone-200/80 p-4`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-stone-500">{stat.label}</span>
              <div className={`rounded-lg ${stat.iconBg} p-1.5`}>
                <Icon className={`h-3.5 w-3.5 ${stat.color}`} />
              </div>
            </div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
          </div>
        );
      })}
    </div>
  );
}
