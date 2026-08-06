'use client';

import { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import Link from 'next/link';

export function Header() {
  const { toggleCart, totalItems } = useCartStore();
  const itemCount = totalItems();

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 transition-all duration-300"
      style={{
        background: scrolled
          ? 'rgba(249,249,249,0.95)'
          : 'rgba(249,249,249,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(49,27,146,0.12)',
        boxShadow: scrolled ? '0 4px 20px rgba(49,27,146,0.08)' : 'none',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link
          href="/"
          className="flex flex-col items-start leading-none group"
          aria-label="On Public — Home"
        >
          <span
            style={{
              fontFamily: 'Fredoka One, sans-serif',
              fontSize: 22,
              fontWeight: 400,
              letterSpacing: 2,
              color: '#311B92',
              textShadow: '0 0 12px rgba(49,27,146,0.2)',
              transition: 'text-shadow 0.3s ease',
              lineHeight: 1,
            }}
          >
            ON PUBLIC
          </span>
          <span
            style={{
              fontFamily: 'Cairo, sans-serif',
              fontSize: 11,
              fontWeight: 700,
              color: '#E53935',
              letterSpacing: 1.5,
              lineHeight: 1,
              marginTop: 3,
            }}
          >
            🪐 BURGER PLANET
          </span>
        </Link>

        {/* Cart Button */}
        <button
          onClick={toggleCart}
          id="header-cart-button"
          className="relative flex items-center gap-2 rounded-full px-5 py-2 text-white font-bold text-sm transition-all duration-300"
          style={{
            background: '#E53935',
            boxShadow: '0 0 14px rgba(229,57,53,0.4)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = '#C62828';
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              '0 0 24px rgba(229,57,53,0.6)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px) scale(1.03)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = '#E53935';
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              '0 0 14px rgba(229,57,53,0.4)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0) scale(1)';
          }}
          aria-label="Open shopping cart"
        >
          <ShoppingCart className="h-4 w-4" />
          <span style={{ fontFamily: 'Inter, sans-serif' }}>Cart</span>

          {/* Item count badge */}
          {mounted && itemCount > 0 && (
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold"
              style={{
                background: '#FFD54F',
                color: '#311B92',
                boxShadow: '0 0 8px rgba(255,213,79,0.6)',
              }}
            >
              {itemCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

