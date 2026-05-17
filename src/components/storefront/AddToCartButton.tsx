'use client';

import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import type { MenuItemWithImages } from '@/types';

interface Props {
  item: MenuItemWithImages;
}

export function AddToCartButton({ item }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      addItem({
        id: item.id,
        name: item.name,
        base_price: item.base_price,
        discount_percentage: item.discount_percentage,
        image_url: item.images?.[0]?.image_url || null,
      });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={isAdding}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-secondary py-3 text-lg font-medium text-white transition hover:bg-brand-primary disabled:opacity-50"
    >
      <ShoppingBag className="h-5 w-5" />
      {isAdding ? 'Adding...' : 'Add to Cart'}
    </button>
  );
}
