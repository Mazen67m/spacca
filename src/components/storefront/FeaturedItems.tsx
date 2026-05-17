'use client';

import { MenuCard } from './MenuCard';
import type { MenuItemWithImages } from '@/types';

interface Props {
  items: MenuItemWithImages[];
}

export function FeaturedItems({ items }: Props) {
  if (!items.length) return null;

  return (
    <section className="mb-12">
      <div className="mb-6">
        <h2 className="font-heading text-3xl font-bold text-brand-secondary">
          ⭐ Featured This Week
        </h2>
        <p className="mt-2 text-stone-600">
          Limited-time specials you won't want to miss
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
