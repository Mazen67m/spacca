'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Clock, Loader2 } from 'lucide-react';

const REDIRECT_SECONDS = 60;

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('orderId');
  const orderNumber = searchParams.get('orderNumber');

  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
  const [redirecting, setRedirecting] = useState(false);

  // ── Tick the countdown ───────────────────────────────────────────────────────
  // Pure state update only — no side-effects allowed inside the updater.
  useEffect(() => {
    if (!orderId) return;

    const interval = setInterval(() => {
      setSecondsLeft(s => Math.max(0, s - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [orderId]);

  // ── Navigate once counter hits zero ──────────────────────────────────────────
  // Separate effect so router.push() is never called inside a state updater.
  useEffect(() => {
    if (secondsLeft === 0 && orderId) {
      setRedirecting(true);
      router.push(`/track/${orderId}`);
    }
  }, [secondsLeft, orderId, router]);

  const progressPct = ((REDIRECT_SECONDS - secondsLeft) / REDIRECT_SECONDS) * 100;

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-2xl border border-green-200 bg-white shadow-lg overflow-hidden">

        {/* Green header */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 px-8 py-10 text-center text-white">
          <CheckCircle className="mx-auto mb-3 h-16 w-16" />
          <h1 className="font-heading text-3xl font-bold">Order Placed!</h1>
          <p className="mt-2 text-green-100 text-sm">Your order is being reviewed by the restaurant</p>
        </div>

        {/* Order number */}
        {orderNumber && (
          <div className="border-b border-stone-100 px-8 py-4 text-center">
            <p className="text-xs text-stone-400 uppercase tracking-wide mb-1">Order Number</p>
            <p className="font-heading text-2xl font-bold text-brand-secondary">{orderNumber}</p>
          </div>
        )}

        {/* Info row */}
        <div className="px-8 py-5 space-y-3">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-stone-400" />
            <p className="text-sm text-stone-600">Estimated delivery within <span className="font-medium">30–45 minutes</span></p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-base">💵</span>
            <p className="text-sm text-stone-600"><span className="font-medium">Cash on Delivery</span> — pay when your order arrives</p>
          </div>
        </div>

        {/* Auto-redirect countdown */}
        {orderId && (
          <div className="mx-8 mb-5 rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-stone-500">
                {redirecting
                  ? 'Opening live tracker…'
                  : `Opening live tracker in ${secondsLeft}s`}
              </p>
              {redirecting
                ? <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-secondary" />
                : <span className="text-xs font-bold text-brand-secondary">{secondsLeft}s</span>
              }
            </div>
            {/* Progress bar */}
            <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-secondary transition-all duration-1000"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="px-8 pb-8 space-y-2">
          {orderId && (
            <Link
              href={`/track/${orderId}`}
              className="flex items-center justify-center gap-2 w-full rounded-full bg-brand-secondary py-3 text-sm font-semibold text-white transition hover:bg-brand-primary"
            >
              📍 Track My Order (Live)
            </Link>
          )}
          <Link
            href="/"
            className="flex items-center justify-center w-full rounded-full border-2 border-stone-200 py-3 text-sm font-medium text-stone-600 transition hover:bg-stone-50"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-stone-500"><Loader2 className="h-6 w-6 animate-spin" /></div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
