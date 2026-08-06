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

    const delivered = orders.filter((o: any) => o.status === 'delivered');
    setStats({
      totalOrders: orders.length,
      revenue: delivered.reduce((s: number, o: any) => s + (o.total_price || 0), 0),
      pendingCount: orders.filter((o: any) => o.status === 'pending').length,
      activeRiders: riders.filter((r: any) => r.current_status !== 'offline').length,
    });
  }, []);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (pollTimer) return;
      pollTimer = setInterval(() => recalculate(), 15_000);
    };

    const stopPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    startPolling();

    const channel = supabase
      .channel('dashboard-stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        recalculate();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_personnel' }, () => {
        recalculate();
      })
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          stopPolling();
        } else if (status === 'CHANNEL_ERROR' || status === 'CLOSED') {
          startPolling();
        }
      });

    return () => {
      stopPolling();
      supabase.removeChannel(channel);
    };
  }, [recalculate]);

  const tiles = [
    {
      label: "Today's Orders",
      value: stats.totalOrders.toString(),
      icon: ShoppingBag,
      accentColor: '#16A34A',
      glowColor: 'rgba(22,163,74,0.12)',
    },
    {
      label: "Today's Revenue",
      value: `L.E. ${stats.revenue.toFixed(2)}`,
      icon: DollarSign,
      accentColor: '#311B92',
      glowColor: 'rgba(49,27,146,0.12)',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingCount.toString(),
      icon: Clock,
      accentColor: stats.pendingCount > 0 ? '#E53935' : 'rgba(26,35,126,0.5)',
      glowColor: stats.pendingCount > 0 ? 'rgba(229,57,53,0.12)' : 'transparent',
    },
    {
      label: 'Active Riders',
      value: stats.activeRiders.toString(),
      icon: Bike,
      accentColor: '#311B92',
      glowColor: 'rgba(49,27,146,0.12)',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
      {tiles.map((tile) => {
        const Icon = tile.icon;
        return (
          <div
            key={tile.label}
            className="rounded-xl p-4 transition-all"
            style={{
              background: '#FFFFFF',
              border: '1.5px solid rgba(49,27,146,0.15)',
              boxShadow: '0 4px 16px rgba(49,27,146,0.05)',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold" style={{ color: '#1A237E', fontFamily: 'Inter, sans-serif' }}>
                {tile.label}
              </span>
              <div className="rounded-lg p-1.5" style={{ background: tile.glowColor }}>
                <Icon className="h-4 w-4" style={{ color: tile.accentColor }} />
              </div>
            </div>
            <div
              className="text-2xl font-bold tabular-nums"
              style={{
                color: tile.accentColor,
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 22,
              }}
            >
              {tile.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}

