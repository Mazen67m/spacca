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
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="sticky top-16 z-30 border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex gap-2 overflow-x-auto py-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => scrollToCategory(cat.slug)}
              className={`whitespace-nowrap rounded-full px-4 py-2 font-medium transition ${
                activeSlug === cat.slug
                  ? 'bg-brand-secondary text-white'
                  : 'bg-stone-100 text-brand-secondary hover:bg-stone-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
