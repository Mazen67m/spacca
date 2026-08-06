'use client';

import { useEffect, useState } from 'react';
import type { Category } from '@/types';

interface Props {
  categories: Category[];
}

export function CategoryNav({ categories }: Props) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length > 0) {
      setActiveSlug(categories[0].slug);
    }
  }, [categories]);

  const scrollToCategory = (slug: string) => {
    setActiveSlug(slug);
    const element = document.getElementById(`category-${slug}`);
    if (!element) return;

    const header = document.querySelector<HTMLElement>('header');
    const nav = document.querySelector<HTMLElement>('[aria-label="Menu categories"]');
    const stickyHeight =
      (header?.offsetHeight ?? 0) + (nav?.offsetHeight ?? 0);

    const gap = 16;
    const offset = stickyHeight + gap;

    const elementPosition = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: elementPosition - offset, behavior: 'smooth' });
  };

  return (
    <nav
      className="sticky top-[57px] z-30"
      style={{
        background: 'rgba(249,249,249,0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(49,27,146,0.12)',
      }}
      aria-label="Menu categories"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" role="tablist">
          {categories.map((cat) => {
            const isActive = activeSlug === cat.slug;
            return (
              <button
                key={cat.id}
                id={`tab-${cat.slug}`}
                role="tab"
                aria-selected={isActive}
                aria-controls={`category-${cat.slug}`}
                onClick={() => scrollToCategory(cat.slug)}
                className="whitespace-nowrap rounded-full px-4.5 py-2 text-sm font-bold transition-all duration-300"
                style={
                  isActive
                    ? {
                        background: '#311B92',
                        color: '#FFFFFF',
                        boxShadow: '0 4px 14px rgba(49,27,146,0.25)',
                        fontFamily: 'Inter, sans-serif',
                        transform: 'scale(1.03)',
                      }
                    : {
                        background: '#FFFFFF',
                        color: '#1A237E',
                        border: '1.5px solid rgba(49,27,146,0.15)',
                        fontFamily: 'Inter, sans-serif',
                      }
                }
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(49,27,146,0.35)';
                    (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(49,27,146,0.15)';
                    (e.currentTarget as HTMLButtonElement).style.background = '#FFFFFF';
                  }
                }}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

