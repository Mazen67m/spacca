'use client';

import { X, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import Link from 'next/link';

export function CartDrawer() {
  const { items, isOpen, setCartOpen, removeItem, updateQty, subtotal, discountTotal, total, deliveryFee, clearCart } =
    useCartStore();

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/40"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-hidden bg-white shadow-2xl">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-stone-200 p-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-brand-secondary">
              <ShoppingBag className="h-5 w-5" /> Your Cart
            </h2>
            <button
              onClick={() => setCartOpen(false)}
              className="rounded-full p-1 hover:bg-stone-100"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {items.length === 0 ? (
              <p className="py-12 text-center text-stone-400">Your cart is empty</p>
            ) : (
              <ul className="space-y-4">
                {items.map((item) => {
                  const itemSubtotal = item.base_price * item.qty;
                  const itemDiscount =
                    (item.base_price * item.discount_percentage * item.qty) / 100;
                  const itemTotal = itemSubtotal - itemDiscount;

                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 rounded-lg border border-stone-200 p-3"
                    >
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-16 w-16 rounded object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-brand-secondary">{item.name}</p>
                        {item.discount_percentage > 0 && (
                          <p className="text-xs text-stone-500">
                            {item.discount_percentage}% off
                          </p>
                        )}
                        <p className="text-sm font-semibold text-brand-primary">
                          ${itemTotal.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="rounded border border-stone-300 p-1 hover:bg-stone-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="rounded border border-stone-300 p-1 hover:bg-stone-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-2 rounded p-1 text-red-500 hover:bg-red-50"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="border-t border-stone-200 p-4">
              <div className="mb-2 space-y-1 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>${subtotal().toFixed(2)}</span>
                </div>
                {discountTotal() > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-${discountTotal().toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Delivery</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
              </div>
              <div className="mb-4 flex justify-between border-t border-stone-200 pt-3 text-lg font-bold text-brand-secondary">
                <span>Total</span>
                <span>${total().toFixed(2)}</span>
              </div>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="block w-full rounded-full bg-brand-secondary py-3 text-center font-medium text-white transition hover:bg-brand-primary"
              >
                Proceed to Checkout
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
