'use client';

import { Plus } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import type { MenuItem } from '@/types';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface MenuCardProps {
  item: MenuItem;
}

export function MenuCard({ item }: MenuCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  const images = (item as any).images || [];
  const primaryImage = images.find((img: any) => img.is_primary)?.image_url || images[0]?.image_url;

  const hasOptions =
    ((item as any).options?.variations?.length ?? 0) > 0 ||
    ((item as any).options?.addons?.length ?? 0) > 0;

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

  const displayPrice =
    item.base_price - (item.base_price * (item.discount_percentage || 0)) / 100;

  return (
    <div
      className="group relative overflow-hidden rounded-2xl"
      style={{
        background: '#FFFFFF',
        border: '1.5px solid rgba(49,27,146,0.15)',
        boxShadow: '0 4px 16px rgba(49,27,146,0.06)',
        transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s cubic-bezier(0.22,1,0.36,1), border-color 0.35s cubic-bezier(0.22,1,0.36,1)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = 'translateY(-6px)';
        el.style.boxShadow = '0 16px 36px rgba(49,27,146,0.15), 0 0 20px rgba(49,27,146,0.1)';
        el.style.borderColor = 'rgba(49,27,146,0.35)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = 'translateY(0)';
        el.style.boxShadow = '0 4px 16px rgba(49,27,146,0.06)';
        el.style.borderColor = 'rgba(49,27,146,0.15)';
      }}
    >
      {/* Image */}
      <div className="block overflow-hidden relative" style={{ background: '#F9F9F9' }}>
        {primaryImage ? (
          <>
            <img
              src={primaryImage}
              alt={item.name}
              className="aspect-[4/3] w-full object-cover"
              style={{ transition: 'transform 0.5s cubic-bezier(0.22,1,0.36,1)' }}
            />
            {/* Bottom gradient overlay */}
            <div
              className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none"
              style={{ background: 'linear-gradient(to top, #FFFFFF, transparent)' }}
            />
          </>
        ) : (
          <div
            className="aspect-[4/3] flex items-center justify-center"
            style={{ background: 'rgba(49,27,146,0.04)' }}
          >
            {/* Geometric placeholder */}
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="22" stroke="rgba(49,27,146,0.2)" strokeWidth="1.5" />
              <circle cx="24" cy="24" r="13" stroke="rgba(49,27,146,0.12)" strokeWidth="1" />
              <circle cx="24" cy="24" r="4" fill="rgba(49,27,146,0.25)" />
            </svg>
          </div>
        )}

        {/* Featured badge */}
        {item.is_featured && (
          <div
            className="absolute top-3 left-3 flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
            style={{
              background: '#FFD54F',
              color: '#311B92',
              boxShadow: '0 2px 8px rgba(49,27,146,0.15)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {/* Star icon */}
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path
                d="M5 1l1.1 2.3L9 3.6l-2 1.9.5 2.7L5 7l-2.5 1.2.5-2.7-2-1.9 2.9-.3L5 1z"
                fill="#311B92"
              />
            </svg>
            <span style={{ fontFamily: 'Cairo, sans-serif', fontWeight: 700 }}>مميز</span>
            <span style={{ opacity: 0.75, fontWeight: 400 }}>· Featured</span>
          </div>
        )}

        {/* Discount badge */}
        {item.discount_percentage && item.discount_percentage > 0 && (
          <div
            className="absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-bold"
            style={{
              background: '#E53935',
              color: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(229,57,53,0.3)',
            }}
          >
            -{item.discount_percentage}%
          </div>
        )}
      </div>

      <div className="p-4">
        <h3>
          <Link
            href={`/menu/${item.slug}`}
            className="font-bold text-lg leading-tight transition-all duration-200 focus:outline-none"
            style={{ fontFamily: 'Inter, sans-serif', color: '#1A237E' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = '#311B92'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = '#1A237E'; }}
          >
            {/* Absolute overlay for full-card click */}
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

        <div className="mt-3 flex items-center justify-between">
          <div className="flex flex-col">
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
                    fontSize: 17,
                    fontWeight: 800,
                    color: '#311B92',
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '-0.01em',
                  }}
                >
                  L.E. {displayPrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 17,
                  fontWeight: 800,
                  color: '#311B92',
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '-0.01em',
                }}
              >
                L.E. {item.base_price.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            aria-label={`أضف ${item.name} إلى السلة · Add ${item.name} to cart`}
            className="relative z-20 flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-white"
            style={{
              background: '#E53935',
              boxShadow: '0 0 10px rgba(229,57,53,0.3)',
              transition: 'box-shadow 0.3s cubic-bezier(0.22,1,0.36,1), transform 0.3s cubic-bezier(0.22,1,0.36,1)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = '#C62828';
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                '0 0 18px rgba(229,57,53,0.5)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.04)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = '#E53935';
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                '0 0 10px rgba(229,57,53,0.3)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
            }}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span style={{ fontFamily: 'Cairo, sans-serif', fontWeight: 800 }}>أضف</span>
            <span style={{ opacity: 0.8, fontSize: 11, fontFamily: 'Inter, sans-serif', fontWeight: 400 }}>· Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}

