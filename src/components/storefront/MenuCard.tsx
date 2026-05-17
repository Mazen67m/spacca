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

  // Safely extract the primary image or first image
  const images = (item as any).images || [];
  const primaryImage = images.find((img: any) => img.is_primary)?.image_url || images[0]?.image_url;

  const handleAdd = () => {
    addItem({
      id: item.id,
      name: item.name,
      base_price: item.base_price,
      discount_percentage: item.discount_percentage || 0,
      image_url: primaryImage,
    });
    toast.success(`${item.name} added to cart`);
  };

  const displayPrice =
    item.base_price - (item.base_price * (item.discount_percentage || 0)) / 100;

  return (
    <div className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      {/* Image */}
      <Link href={`/menu/${item.slug}`} className="block overflow-hidden bg-stone-100">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={item.name}
            className="aspect-[4/3] w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="aspect-[4/3] bg-stone-200" />
        )}
      </Link>

      <div className="p-4">
        <Link href={`/menu/${item.slug}`}>
          <h3 className="font-heading text-lg font-semibold text-brand-secondary transition hover:text-brand-primary">
            {item.name}
          </h3>
        </Link>

        {item.description && (
          <p className="mt-1 text-sm text-stone-500 line-clamp-2">{item.description}</p>
        )}

        {item.is_featured && (
          <div className="mt-2 inline-block rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800">
            ⭐ Featured
          </div>
        )}

        <div className="mt-3 flex items-center justify-between">
          <div className="flex flex-col">
            {item.discount_percentage && item.discount_percentage > 0 ? (
              <>
                <span className="text-xs text-stone-400 line-through">
                  ${item.base_price.toFixed(2)}
                </span>
                <span className="text-lg font-bold text-brand-primary">
                  ${displayPrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-brand-secondary">
                ${item.base_price.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center gap-1 rounded-full bg-brand-secondary px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-primary"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
