'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart-store';
import type { MenuItemWithImages } from '@/types';
import toast from 'react-hot-toast';

interface Props {
  items: MenuItemWithImages[];
}

/* ─── Countdown hook ────────────────────────────────────────────── */
function useMidnightCountdown() {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      setTimeLeft({
        h: Math.floor(diff / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return timeLeft;
}

/* ─── Featured card ─────────────────────────────────────────────── */
function FeaturedCard({ item }: { item: MenuItemWithImages }) {
  const addItem = useCartStore((s) => s.addItem);
  const images = (item as any).images || [];
  const primaryImage =
    images.find((img: any) => img.is_primary)?.image_url || images[0]?.image_url;
  const hasOptions =
    ((item as any).options?.variations?.length ?? 0) > 0 ||
    ((item as any).options?.addons?.length ?? 0) > 0;

  const displayPrice =
    item.base_price - (item.base_price * (item.discount_percentage || 0)) / 100;

  const handleAdd = () => {
    if (hasOptions) {
      window.location.href = `/menu/${item.slug}`;
      return;
    }
    addItem({
      id: item.id,
      name: item.name,
      base_price: item.base_price,
      discount_percentage: item.discount_percentage || 0,
      image_url: primaryImage,
      available_addons: (item as any).options?.addons ?? [],
    });
    toast.success(`${item.name} added to cart 🪐`);
  };

  return (
    <article
      className="group relative flex-none overflow-hidden rounded-2xl"
      style={{
        width: 'clamp(280px, 40vw, 380px)',
        background: '#FFFFFF',
        border: '1.5px solid rgba(49,27,146,0.18)',
        boxShadow: '0 4px 16px rgba(49,27,146,0.06)',
        transition:
          'border-color 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s cubic-bezier(0.22,1,0.36,1), transform 0.4s cubic-bezier(0.22,1,0.36,1)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(49,27,146,0.4)';
        el.style.boxShadow =
          '0 16px 36px rgba(49,27,146,0.15), 0 0 20px rgba(49,27,146,0.08)';
        el.style.transform = 'translateY(-6px)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(49,27,146,0.18)';
        el.style.boxShadow = '0 4px 16px rgba(49,27,146,0.06)';
        el.style.transform = 'translateY(0)';
      }}
    >
      {/* Image — 16:9 */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '16/9', background: '#F9F9F9' }}>
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={item.name}
            className="h-full w-full object-cover"
            style={{
              transition: 'transform 0.6s cubic-bezier(0.22,1,0.36,1)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLImageElement).style.transform = 'scale(1.07)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLImageElement).style.transform = 'scale(1)';
            }}
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ background: 'rgba(49,27,146,0.04)' }}
          >
            {/* Placeholder ring */}
            <svg
              width="56"
              height="56"
              viewBox="0 0 56 56"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="28" cy="28" r="26" stroke="rgba(49,27,146,0.2)" strokeWidth="2" />
              <circle cx="28" cy="28" r="16" stroke="rgba(49,27,146,0.12)" strokeWidth="1.5" />
              <circle cx="28" cy="28" r="5" fill="rgba(49,27,146,0.25)" />
            </svg>
          </div>
        )}

        {/* Scrim — bottom fade */}
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.6) 60%, transparent 100%)',
          }}
        />

        {/* Discount badge */}
        {item.discount_percentage != null && item.discount_percentage > 0 && (
          <div
            className="absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-bold"
            style={{
              background: '#E53935',
              color: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(229,57,53,0.3)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            -{item.discount_percentage}%
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <h3
          className="font-bold leading-tight"
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 18,
            color: '#1A237E',
          }}
        >
          <Link
            href={`/menu/${item.slug}`}
            className="focus:outline-none"
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            {/* Full-card click overlay */}
            <span className="absolute inset-0 z-10" aria-hidden="true" />
            {item.name}
          </Link>
        </h3>

        {item.description && (
          <p
            className="mt-1 text-sm line-clamp-2"
            style={{ color: 'rgba(26,35,126,0.6)', fontFamily: 'Inter, sans-serif' }}
          >
            {item.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between">
          {/* Price */}
          <div className="flex flex-col gap-0.5">
            {item.discount_percentage && item.discount_percentage > 0 ? (
              <>
                <span
                  className="text-xs line-through"
                  style={{ color: 'rgba(26,35,126,0.4)', fontFamily: 'Inter, sans-serif' }}
                >
                  L.E. {item.base_price.toFixed(2)}
                </span>
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 20,
                    fontWeight: 800,
                    color: '#311B92',
                  }}
                >
                  L.E. {displayPrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#311B92',
                }}
              >
                L.E. {item.base_price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Red Add button */}
          <button
            onClick={handleAdd}
            className="relative z-20 flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white"
            style={{
              background: '#E53935',
              boxShadow: '0 0 12px rgba(229,57,53,0.3)',
              fontFamily: 'Inter, sans-serif',
              transition: 'box-shadow 0.3s cubic-bezier(0.22,1,0.36,1), transform 0.3s cubic-bezier(0.22,1,0.36,1)',
            }}
            onMouseEnter={(e) => {
              const btn = e.currentTarget;
              btn.style.background = '#C62828';
              btn.style.boxShadow = '0 0 20px rgba(229,57,53,0.5)';
              btn.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              const btn = e.currentTarget;
              btn.style.background = '#E53935';
              btn.style.boxShadow = '0 0 12px rgba(229,57,53,0.3)';
              btn.style.transform = 'scale(1)';
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 13 13"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6.5 1v11M1 6.5h11"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span style={{ fontFamily: 'Cairo, sans-serif', fontWeight: 800 }}>أضف</span>
          </button>
        </div>
      </div>
    </article>
  );
}

/* ─── Main export ───────────────────────────────────────────────── */
export function FeaturedItems({ items }: Props) {
  const { h, m, s } = useMidnightCountdown();
  const railRef = useRef<HTMLDivElement>(null);

  if (!items.length) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="mb-12">
      {/* Header row */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            style={{
              fontFamily: 'Fredoka One, sans-serif',
              fontSize: 'clamp(1.5rem, 3.5vw, 2rem)',
              fontWeight: 400,
              color: '#311B92',
              lineHeight: 1.1,
            }}
          >
            Featured This Week
          </h2>
          <p
            className="mt-1.5 text-sm font-semibold"
            style={{ color: 'rgba(49,27,146,0.7)', fontFamily: 'Cairo, sans-serif' }}
          >
            أطباق مميزة — Limited-time specials you won&apos;t want to miss
          </p>
          {/* Brand rule */}
          <div
            className="mt-2.5 h-1 w-28 rounded-full"
            style={{
              background: '#FFD54F',
            }}
          />
        </div>

        {/* Countdown clock */}
        <div
          className="flex items-center gap-3 rounded-xl px-4 py-2.5"
          style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(49,27,146,0.18)',
            boxShadow: '0 4px 14px rgba(49,27,146,0.06)',
          }}
          aria-label={`Offer ends in ${h} hours ${m} minutes ${s} seconds`}
        >
          {/* Live indicator dot */}
          <span className="relative flex h-2.5 w-2.5 flex-none" aria-hidden="true">
            <span
              className="absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{
                background: '#E53935',
                animation: 'ping-soft 1.4s cubic-bezier(0,0,0.2,1) infinite',
              }}
            />
            <span
              className="relative inline-flex h-2.5 w-2.5 rounded-full"
              style={{ background: '#E53935' }}
            />
          </span>

          <div className="flex items-center gap-1.5">
            {/* Hours */}
            <div className="flex flex-col items-center">
              <span
                style={{
                  fontFamily: 'Fredoka One, sans-serif',
                  fontSize: 18,
                  fontWeight: 400,
                  color: '#311B92',
                  lineHeight: 1,
                  minWidth: '1.6ch',
                  textAlign: 'center',
                }}
              >
                {pad(h)}
              </span>
              <span
                style={{
                  fontSize: 9,
                  color: 'rgba(26,35,126,0.6)',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                HR
              </span>
            </div>

            <span
              style={{
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 16,
                color: 'rgba(49,27,146,0.3)',
                lineHeight: 1,
                paddingBottom: 8,
              }}
            >
              :
            </span>

            {/* Minutes */}
            <div className="flex flex-col items-center">
              <span
                style={{
                  fontFamily: 'Fredoka One, sans-serif',
                  fontSize: 18,
                  fontWeight: 400,
                  color: '#311B92',
                  lineHeight: 1,
                  minWidth: '1.6ch',
                  textAlign: 'center',
                }}
              >
                {pad(m)}
              </span>
              <span
                style={{
                  fontSize: 9,
                  color: 'rgba(26,35,126,0.6)',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                MIN
              </span>
            </div>

            <span
              style={{
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 16,
                color: 'rgba(49,27,146,0.3)',
                lineHeight: 1,
                paddingBottom: 8,
              }}
            >
              :
            </span>

            {/* Seconds */}
            <div className="flex flex-col items-center">
              <span
                style={{
                  fontFamily: 'Fredoka One, sans-serif',
                  fontSize: 18,
                  fontWeight: 400,
                  color: '#311B92',
                  lineHeight: 1,
                  minWidth: '1.6ch',
                  textAlign: 'center',
                }}
              >
                {pad(s)}
              </span>
              <span
                style={{
                  fontSize: 9,
                  color: 'rgba(26,35,126,0.6)',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                SEC
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Carousel scroll rail */}
      <div className="relative">
        {/* Left fade edge */}
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-8"
          style={{ background: 'linear-gradient(to right, #F9F9F9, transparent)' }}
          aria-hidden="true"
        />
        {/* Right fade */}
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20"
          style={{ background: 'linear-gradient(to left, #F9F9F9, transparent)' }}
          aria-hidden="true"
        />

        <div
          ref={railRef}
          className="no-scrollbar flex gap-5 overflow-x-auto pb-3"
          style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
        >
          {items.map((item) => (
            <div key={item.id} style={{ scrollSnapAlign: 'start' }}>
              <FeaturedCard item={item} />
            </div>
          ))}
          {/* End spacer */}
          <div className="flex-none w-4" aria-hidden="true" />
        </div>
      </div>

      {/* Swipe hint */}
      <p
        className="mt-3 text-center text-xs sm:hidden font-medium"
        style={{ color: 'rgba(26,35,126,0.5)', fontFamily: 'Inter, sans-serif' }}
        aria-hidden="true"
      >
        swipe to explore
      </p>
    </section>
  );
}

