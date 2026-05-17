'use client';

import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import Link from 'next/link';

export function Header() {
  const { toggleCart, totalItems } = useCartStore();
  const itemCount = totalItems();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-heading text-2xl font-bold text-brand-secondary">
          SPACCA
        </Link>

        <button
          onClick={toggleCart}
          className="relative rounded-full bg-brand-secondary p-3 text-white transition hover:bg-brand-primary"
          aria-label="Open shopping cart"
        >
          <ShoppingCart className="h-5 w-5" />
          {itemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {itemCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
