'use client';

import { useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { CheckCircle2, Clock, Bike, PackageCheck, ShoppingBag, Loader2 } from 'lucide-react';
import Link from 'next/link';

const STEPS = [
  { status: 'pending',          icon: ShoppingBag,   label: 'Order Received',     desc: 'We have your order and are reviewing it.' },
  { status: 'confirmed',        icon: CheckCircle2,  label: 'Order Confirmed',     desc: 'Great news! Your order has been confirmed.' },
  { status: 'ready',            icon: PackageCheck,  label: 'Ready for Delivery',  desc: 'Your order is packed and ready to go.' },
  { status: 'out_for_delivery', icon: Bike,          label: 'On the Way',          desc: 'Your rider is heading to you right now!' },
  { status: 'delivered',        icon: CheckCircle2,  label: 'Delivered',           desc: 'Enjoy your meal! 🎉' },
];

const STATUS_INDEX: Record<string, number> = {
  pending: 0, confirmed: 1, ready: 2, out_for_delivery: 3, delivered: 4,
};

const TERMINAL_STATUSES = new Set(['delivered', 'cancelled']);
const POLL_INTERVAL_MS = 10_000; // poll every 10 s as a Realtime fallback

interface Props {
  orderId: string;
  initialStatus: string;
  orderNumber: string;
}

export function OrderTracker({ orderId, initialStatus, orderNumber }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [justChanged, setJustChanged] = useState(false);
  // Keep a mutable ref so the Realtime/poll callbacks always read the latest value
  // without needing to be in the dependency array (avoids stale-closure bug).
  const statusRef = useRef(initialStatus);

  const currentStep = STATUS_INDEX[status] ?? 0;

  /** Apply a new status from Realtime or polling */
  const applyStatus = (newStatus: string) => {
    if (!newStatus || newStatus === statusRef.current) return;
    statusRef.current = newStatus;
    setStatus(newStatus);
    setJustChanged(true);
    setTimeout(() => setJustChanged(false), 3000);

    // Browser push notification
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      const step = STEPS[STATUS_INDEX[newStatus]];
      if (step) {
        new Notification(`SPACCA — Order ${orderNumber}`, {
          body: `${step.label}: ${step.desc}`,
          icon: '/favicon.ico',
        });
      }
    }
  };

  // ── Notification permission request ──────────────────────────────────────────
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission();
    }
  }, []);

  // ── Realtime subscription + polling fallback ──────────────────────────────────
  // Empty deps: subscribe exactly once for the lifetime of this component.
  // statusRef lets callbacks always read the current status without being stale.
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    // ── Polling fallback ──────────────────────────────────────────────────────
    const poll = async () => {
      // Stop polling once the order has reached a terminal state
      if (TERMINAL_STATUSES.has(statusRef.current)) return;
      try {
        const { data } = await supabase
          .from('orders')
          .select('status')
          .eq('id', orderId)
          .single();
        if (data?.status) applyStatus(data.status);
      } catch {
        // Silently ignore network errors during polling
      }
    };

    const pollTimer = setInterval(poll, POLL_INTERVAL_MS);

    // ── Realtime subscription ─────────────────────────────────────────────────
    const channel = supabase
      .channel(`order-track-${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        (payload) => {
          applyStatus(payload.new.status as string);
        }
      )
      .subscribe();

    return () => {
      clearInterval(pollTimer);
      supabase.removeChannel(channel);
    };
  }, [orderId, orderNumber]); // orderId & orderNumber are stable — never cause a re-subscribe

  // ── Cancelled state ───────────────────────────────────────────────────────────
  if (status === 'cancelled') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="text-2xl mb-2">😔</p>
        <h2 className="font-bold text-red-800 text-lg">Order Cancelled</h2>
        <p className="text-red-600 text-sm mt-1">This order has been cancelled. Please contact us for assistance.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-brand-secondary px-6 py-2 text-sm font-medium text-white">Go back home</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status flash banner */}
      {justChanged && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800 animate-pulse">
          ✅ {STEPS[currentStep]?.label} — {STEPS[currentStep]?.desc}
        </div>
      )}

      {/* Progress stepper card */}
      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        {/* Header row */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-stone-500">
            Order <span className="font-semibold text-stone-800">{orderNumber}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-stone-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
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
                  <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                    done   ? 'border-green-500 bg-green-500' :
                    active ? 'border-brand-secondary bg-brand-secondary' :
                             'border-stone-200 bg-white'
                  }`}>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    ) : active ? (
                      <Icon className="h-4 w-4 text-white" />
                    ) : (
                      <Icon className="h-4 w-4 text-stone-300" />
                    )}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`w-0.5 flex-1 my-1 min-h-[1.5rem] transition-colors duration-500 ${done ? 'bg-green-400' : 'bg-stone-200'}`} />
                  )}
                </div>

                {/* Label */}
                <div className={`pb-4 pt-1.5 flex-1 transition-opacity duration-300 ${pending ? 'opacity-40' : ''}`}>
                  <p className={`font-semibold text-sm ${
                    active ? 'text-brand-secondary' :
                    done   ? 'text-green-700' :
                             'text-stone-400'
                  }`}>
                    {step.label}
                    {active && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-stone-400">
                        <Loader2 className="h-3 w-3 animate-spin" />waiting…
                      </span>
                    )}
                  </p>
                  {(active || done) && (
                    <p className="text-xs text-stone-500 mt-0.5">{step.desc}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-stone-400">
        💵 Cash on Delivery — Pay when your order arrives
      </p>
    </div>
  );
}
