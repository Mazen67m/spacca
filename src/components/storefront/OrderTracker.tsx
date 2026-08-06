'use client';

import { useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { CheckCircle2, Clock, Bike, PackageCheck, ShoppingBag, Loader2 } from 'lucide-react';
import Link from 'next/link';

const STEPS = [
  { status: 'pending',          icon: ShoppingBag,   label: 'Order Received',     desc: 'We have your order and are reviewing it.' },
  { status: 'confirmed',        icon: CheckCircle2,  label: 'Order Confirmed',     desc: 'Great news! Your order has been confirmed.' },
  { status: 'ready',            icon: PackageCheck,  label: 'Ready for Delivery',  desc: 'Your order is packed and ready to go.' },
  { status: 'out_for_delivery', icon: Bike,          label: 'On the Way',          desc: 'Your rider is heading to you right now! 🚀' },
  { status: 'delivered',        icon: CheckCircle2,  label: 'Delivered',           desc: 'Enjoy your meal! 🎉🪐' },
];

const STATUS_INDEX: Record<string, number> = {
  pending: 0, confirmed: 1, ready: 2, out_for_delivery: 3, delivered: 4,
};

const TERMINAL_STATUSES = new Set(['delivered', 'cancelled']);
const POLL_INTERVAL_MS = 10_000;

interface Props {
  orderId: string;
  initialStatus: string;
  orderNumber: string;
}

export function OrderTracker({ orderId, initialStatus, orderNumber }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [justChanged, setJustChanged] = useState(false);
  const statusRef = useRef(initialStatus);

  const currentStep = STATUS_INDEX[status] ?? 0;

  const applyStatus = (newStatus: string) => {
    if (!newStatus || newStatus === statusRef.current) return;
    statusRef.current = newStatus;
    setStatus(newStatus);
    setJustChanged(true);
    setTimeout(() => setJustChanged(false), 3000);

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      const step = STEPS[STATUS_INDEX[newStatus]];
      if (step) {
        new Notification(`On Public — Order ${orderNumber}`, {
          body: `${step.label}: ${step.desc}`,
          icon: '/favicon.ico',
        });
      }
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    const poll = async () => {
      if (TERMINAL_STATUSES.has(statusRef.current)) return;
      try {
        const { data } = await supabase.from('orders').select('status').eq('id', orderId).single();
        if (data?.status) applyStatus(data.status);
      } catch { /* silent */ }
    };

    const pollTimer = setInterval(poll, POLL_INTERVAL_MS);

    const channel = supabase
      .channel(`order-track-${orderId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        (payload: any) => applyStatus(payload.new.status as string)
      )
      .subscribe();

    return () => {
      clearInterval(pollTimer);
      supabase.removeChannel(channel);
    };
  }, [orderId, orderNumber]);

  // Cancelled state
  if (status === 'cancelled') {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(229,57,53,0.3)',
          boxShadow: '0 4px 16px rgba(229,57,53,0.08)',
        }}
      >
        <p className="text-3xl mb-3">😔</p>
        <h2
          className="font-bold text-lg mb-1"
          style={{ color: '#E53935', fontFamily: 'Fredoka One, sans-serif', fontSize: 20 }}
        >
          Order Cancelled
        </h2>
        <p className="text-sm mb-4" style={{ color: 'rgba(26,35,126,0.6)' }}>
          This order has been cancelled. Please contact us for assistance.
        </p>
        <Link
          href="/"
          className="inline-block rounded-full px-6 py-2.5 text-sm font-bold text-white transition-all"
          style={{
            background: '#E53935',
            boxShadow: '0 0 14px rgba(229,57,53,0.4)',
          }}
        >
          🪐 Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status flash banner */}
      {justChanged && (
        <div
          className="rounded-xl px-4 py-3 text-sm font-bold animate-neon-pulse"
          style={{
            background: 'rgba(49,27,146,0.08)',
            border: '1.5px solid rgba(49,27,146,0.3)',
            color: '#311B92',
          }}
        >
          🌟 {STEPS[currentStep]?.label} — {STEPS[currentStep]?.desc}
        </div>
      )}

      {/* Progress stepper card */}
      <div
        className="rounded-xl p-6"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(49,27,146,0.15)',
          boxShadow: '0 4px 16px rgba(49,27,146,0.06)',
        }}
      >
        {/* Header row */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>
            Order{' '}
            <span className="font-bold" style={{ color: '#311B92' }}>
              {orderNumber}
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: '#16A34A' }}>
            <span className="relative flex h-2 w-2">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ background: '#16A34A' }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ background: '#16A34A' }}
              />
            </span>
            Live tracking
          </span>
        </div>

        {/* Steps */}
        <div className="mt-6 space-y-0">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const done    = i < currentStep;
            const active  = i === currentStep;
            const pending = i > currentStep;

            return (
              <div key={step.status} className="flex gap-4">
                {/* Connector + dot */}
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full transition-all duration-500"
                    style={
                      done
                        ? { border: '2px solid #16A34A', background: '#16A34A' }
                        : active
                        ? {
                            border: '2px solid #311B92',
                            background: 'rgba(49,27,146,0.12)',
                            boxShadow: '0 0 16px rgba(49,27,146,0.25)',
                          }
                        : { border: '1.5px solid rgba(49,27,146,0.15)', background: '#F9F9F9' }
                    }
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    ) : active ? (
                      <Icon className="h-4 w-4" style={{ color: '#311B92' }} />
                    ) : (
                      <Icon className="h-4 w-4" style={{ color: 'rgba(26,35,126,0.3)' }} />
                    )}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className="w-0.5 flex-1 my-1 min-h-[1.5rem] transition-colors duration-500"
                      style={{
                        background: done
                          ? 'linear-gradient(to bottom, #16A34A, rgba(22,163,74,0.3))'
                          : 'rgba(49,27,146,0.12)',
                      }}
                    />
                  )}
                </div>

                {/* Label */}
                <div
                  className="pb-4 pt-1.5 flex-1 transition-opacity duration-300"
                  style={{ opacity: pending ? 0.4 : 1 }}
                >
                  <p
                    className="font-bold text-sm"
                    style={{
                      color: active ? '#311B92' : done ? '#16A34A' : 'rgba(26,35,126,0.4)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {step.label}
                    {active && (
                      <span
                        className="ml-2 inline-flex items-center gap-1 text-xs font-semibold"
                        style={{ color: '#311B92' }}
                      >
                        <Loader2 className="h-3 w-3 animate-spin" />
                        waiting…
                      </span>
                    )}
                  </p>
                  {(active || done) && (
                    <p className="text-xs mt-0.5 font-medium" style={{ color: 'rgba(26,35,126,0.65)' }}>
                      {step.desc}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>
        💵 Cash on Delivery — Pay when your order arrives
      </p>
    </div>
  );
}

