'use client';

import { useEffect, useState, useCallback } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { ShoppingBag, DollarSign, Clock, Bike } from 'lucide-react';

interface Stats {
  totalOrders: number;
  revenue: number;
  pendingCount: number;
  activeRiders: number;
}

interface Props {
  initialStats: Stats;
}

export function LiveDashboardStats({ initialStats }: Props) {
  const [stats, setStats] = useState<Stats>(initialStats);

  const recalculate = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ordersRes, ridersRes] = await Promise.all([
      supabase
        .from('orders')
        .select('status, total_price')
        .gte('created_at', today.toISOString()),
      supabase
        .from('delivery_personnel')
        .select('current_status')
        .eq('is_active', true),
    ]);

    const orders = ordersRes.data || [];
    const riders = ridersRes.data || [];

    const delivered = orders.filter(o => o.status === 'delivered');
    setStats({
      totalOrders: orders.length,
      revenue: delivered.reduce((s, o) => s + (o.total_price || 0), 0),
      pendingCount: orders.filter(o => o.status === 'pending').length,
      activeRiders: riders.filter(r => r.current_status !== 'offline').length,
    });
  }, []);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    // Polling fallback: recalculate every 15 s regardless of Realtime events
    const pollTimer = setInterval(() => recalculate(), 15_000);

    // Subscribe to order / rider changes → recalculate stats live
    const channel = supabase
      .channel('dashboard-stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        recalculate();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_personnel' }, () => {
        recalculate();
      })
      .subscribe();

    return () => {
      clearInterval(pollTimer);
      supabase.removeChannel(channel);
    };
  }, [recalculate]);

  const tiles = [
    {
      label: "Today's Orders",
      value: stats.totalOrders.toString(),
      icon: ShoppingBag,
      color: 'text-brand-secondary',
      bg: 'bg-green-50',
      iconBg: 'bg-green-100',
    },
    {
      label: "Today's Revenue",
      value: `$${stats.revenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-brand-primary',
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingCount.toString(),
      icon: Clock,
      color: stats.pendingCount > 0 ? 'text-amber-600' : 'text-stone-500',
      bg: stats.pendingCount > 0 ? 'bg-amber-50' : 'bg-stone-50',
      iconBg: stats.pendingCount > 0 ? 'bg-amber-100' : 'bg-stone-100',
    },
    {
      label: 'Active Riders',
      value: stats.activeRiders.toString(),
      icon: Bike,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
      {tiles.map((tile) => {
        const Icon = tile.icon;
        return (
          <div key={tile.label} className={`rounded-xl ${tile.bg} border border-stone-200/80 p-4 transition-all`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-stone-500">{tile.label}</span>
              <div className={`rounded-lg ${tile.iconBg} p-1.5`}>
                <Icon className={`h-3.5 w-3.5 ${tile.color}`} />
              </div>
            </div>
            <div className={`text-2xl font-bold tabular-nums ${tile.color}`}>{tile.value}</div>
          </div>
        );
      })}
    </div>
  );
}
