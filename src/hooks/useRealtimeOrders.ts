'use client';

import { useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { OrderWithDelivery } from '@/types';
import toast from 'react-hot-toast';

const POLL_INTERVAL_MS = 15_000; // fallback poll every 15 s

async function fetchActiveOrders(): Promise<OrderWithDelivery[]> {
  const supabase = createSupabaseBrowserClient();
  const { data } = await supabase
    .from('orders')
    .select('*, delivery_personnel:delivery_personnel_id(*)')
    .in('status', ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'])
    .order('created_at', { ascending: false });
  return (data as OrderWithDelivery[]) || [];
}

export type RealtimeStatus = 'connecting' | 'live' | 'polling' | 'error';

export function useRealtimeOrders(initialOrders: OrderWithDelivery[]): {
  orders: OrderWithDelivery[];
  realtimeStatus: RealtimeStatus;
} {
  // Seed state only on first mount; don't let initialOrders changes reset subscriptions
  const seeded = useRef(false);
  const [orders, setOrders] = useState<OrderWithDelivery[]>(() => initialOrders);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('connecting');

  useEffect(() => {
    if (!seeded.current) {
      setOrders(initialOrders);
      seeded.current = true;
    }
  }, [initialOrders]);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      setRealtimeStatus('polling');
      if (pollTimer) return;
      pollTimer = setInterval(async () => {
        try {
          const fresh = await fetchActiveOrders();
          setOrders(fresh);
        } catch {
          // Silently ignore poll errors
        }
      }, POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    // Start polling until we are confirmed subscribed
    startPolling();

    // ── Realtime subscription ─────────────────────────────────────────────────
    const channel = supabase
      .channel('admin:orders:feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        async (payload: any) => {
          if (payload.eventType === 'INSERT') {
            // Fetch the full row (with delivery_personnel joined) for new orders
            const { data } = await supabase
              .from('orders')
              .select('*, delivery_personnel:delivery_personnel_id(*)')
              .eq('id', (payload.new as any).id)
              .single();

            if (data) {
              const newOrder = data as OrderWithDelivery;
              // Only show active-status orders in the feed
              if (
                ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(
                  newOrder.status
                )
              ) {
                setOrders((prev) => [newOrder, ...prev]);
                try {
                  const audio = new Audio('/sounds/bell.mp3');
                  audio.play().catch(() => {});
                } catch {
                  // Ignore audio errors (browser autoplay policy)
                }
                toast.success(`New order: ${newOrder.order_number}`);
              }
            }
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as OrderWithDelivery;
            // If status moved to a terminal state, remove from the active feed
            if (['delivered', 'cancelled'].includes(updated.status)) {
              setOrders((prev) => prev.filter((o) => o.id !== updated.id));
            } else {
              setOrders((prev) =>
                prev.map((o) => (o.id === updated.id ? { ...o, ...updated } : o))
              );
            }
          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) => prev.filter((o) => o.id !== (payload.old as any).id));
          }
        }
      )
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          stopPolling();
          setRealtimeStatus('live');
        } else if (status === 'CHANNEL_ERROR') {
          setRealtimeStatus('error');
          startPolling();
        } else if (status === 'CLOSED') {
          setRealtimeStatus('polling');
          startPolling();
        }
      });

    return () => {
      stopPolling();
      supabase.removeChannel(channel);
    };
  }, []); // ← empty deps: subscribe once, never torn down

  return { orders, realtimeStatus };
}
