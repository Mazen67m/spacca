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
      accentColor: '#16A34A',
      glowColor: 'rgba(22,163,74,0.12)',
    },
    {
      label: "Today's Revenue",
      value: `L.E. ${revenue.toFixed(2)}`,
      icon: DollarSign,
      accentColor: '#311B92',
      glowColor: 'rgba(49,27,146,0.12)',
    },
    {
      label: 'Pending Orders',
      value: pendingCount.toString(),
      icon: Clock,
      accentColor: pendingCount > 0 ? '#E53935' : 'rgba(26,35,126,0.5)',
      glowColor: pendingCount > 0 ? 'rgba(229,57,53,0.12)' : 'rgba(26,35,126,0.06)',
    },
    {
      label: 'Active Riders',
      value: activeRiders.toString(),
      icon: Bike,
      accentColor: '#311B92',
      glowColor: 'rgba(49,27,146,0.12)',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-xl p-4"
            style={{
              background: '#FFFFFF',
              border: '1.5px solid rgba(49,27,146,0.15)',
              boxShadow: '0 4px 16px rgba(49,27,146,0.05)',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className="text-xs font-bold"
                style={{ color: '#1A237E', fontFamily: 'Inter, sans-serif' }}
              >
                {stat.label}
              </span>
              <div
                className="rounded-lg p-1.5"
                style={{ background: stat.glowColor }}
              >
                <Icon className="h-4 w-4" style={{ color: stat.accentColor }} />
              </div>
            </div>
            <div
              className="text-2xl font-bold"
              style={{
                color: stat.accentColor,
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 22,
              }}
            >
              {stat.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}

