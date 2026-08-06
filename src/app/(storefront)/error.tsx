'use client';

import { useEffect } from 'react';

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Storefront error boundary — catches thrown errors from fetchMenu() and
 * fetchFeaturedItems() that bubble through the async Server Component tree.
 *
 * Next.js App Router: error.tsx wraps the page.tsx for this route segment
 * and any nested layouts, but NOT the parent layout (Header, CartDrawer stay).
 */
export default function StorefrontError({ error, reset }: Props) {
  useEffect(() => {
    // Log to your error reporting service here (e.g. Sentry)
    console.error('[Storefront] Page error:', error);
  }, [error]);

  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
      role="alert"
      aria-live="assertive"
    >
      {/* Brand-consistent error state */}
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        className="mb-6"
      >
        {/* Broken orbit rings */}
        <circle
          cx="28"
          cy="28"
          r="24"
          stroke="rgba(49,27,146,0.25)"
          strokeWidth="2"
          strokeDasharray="4 6"
        />
        <circle cx="28" cy="28" r="14" stroke="rgba(49,27,146,0.15)" strokeWidth="1.5" />
        {/* Warning mark */}
        <path
          d="M28 18v12M28 33v2"
          stroke="#311B92"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <h1
        style={{
          fontFamily: 'Fredoka One, sans-serif',
          fontSize: 'clamp(1.25rem, 4vw, 1.75rem)',
          fontWeight: 400,
          color: '#311B92',
          lineHeight: 1.2,
          marginBottom: 12,
        }}
      >
        المجرة تعاني من تشويش
      </h1>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 15,
          color: 'rgba(26,35,126,0.65)',
          maxWidth: 360,
          lineHeight: 1.65,
          marginBottom: 8,
        }}
      >
        The menu couldn&apos;t be loaded from our servers.
      </p>
      <p
        style={{
          fontFamily: 'Cairo, sans-serif',
          fontSize: 14,
          color: 'rgba(26,35,126,0.5)',
          maxWidth: 360,
          lineHeight: 1.65,
          marginBottom: 32,
        }}
      >
        تعذّر تحميل القائمة — تحقق من اتصالك وأعد المحاولة
      </p>

      <button
        onClick={reset}
        className="flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold"
        style={{
          background: '#E53935',
          color: '#fff',
          boxShadow: '0 4px 16px rgba(229,57,53,0.35)',
          fontFamily: 'Cairo, sans-serif',
          transition: 'box-shadow 0.3s cubic-bezier(0.22,1,0.36,1), transform 0.3s cubic-bezier(0.22,1,0.36,1)',
        }}
        onMouseEnter={(e) => {
          const btn = e.currentTarget;
          btn.style.background = '#C62828';
          btn.style.boxShadow = '0 8px 28px rgba(229,57,53,0.5)';
          btn.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          const btn = e.currentTarget;
          btn.style.background = '#E53935';
          btn.style.boxShadow = '0 4px 16px rgba(229,57,53,0.35)';
          btn.style.transform = 'scale(1)';
        }}
      >
        {/* Refresh icon — SVG */}
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <path
            d="M13.5 2.5A7 7 0 1 0 14 8.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M10 2.5h3.5V6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        أعد المحاولة · Try Again
      </button>
    </div>
  );
}
