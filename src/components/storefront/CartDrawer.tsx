'use client';

import { useEffect, useState } from 'react';
import { X, ShoppingBag, Trash2, Plus, Minus, ChevronDown, Check } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import type { CartItemAddon } from '@/types';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

// ── Fetch addons by category from the DB (client-side) ───────────────────────
async function fetchAddonsForCategory(categoryId: string | null): Promise<{ name: string; price: number }[]> {
  const supabase = createSupabaseBrowserClient();

  if (categoryId) {
    const [globalRes, categoryRes] = await Promise.all([
      supabase.from('addons').select('name, price').is('category_id', null).eq('is_active', true).order('display_order'),
      supabase.from('addons').select('name, price').eq('category_id', categoryId).eq('is_active', true).order('display_order'),
    ]);
    const global = globalRes.data || [];
    const specific = categoryRes.data || [];
    // Merge, deduplicate by name
    const seen = new Set<string>();
    const merged: { name: string; price: number }[] = [];
    for (const a of [...global, ...specific]) {
      if (!seen.has(a.name)) { seen.add(a.name); merged.push(a); }
    }
    return merged;
  } else {
    const { data } = await supabase
      .from('addons')
      .select('name, price')
      .is('category_id', null)
      .eq('is_active', true)
      .order('display_order');
    return data || [];
  }
}

// ── Per-item add-on dropdown ─────────────────────────────────────────────────
function AddonDropdown({
  cartKey,
  categoryId,
  selected,
}: {
  cartKey: string;
  categoryId: string | null | undefined;
  selected: CartItemAddon[];
}) {
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState<{ name: string; price: number }[]>([]);
  const updateItemAddons = useCartStore((s) => s.updateItemAddons);

  useEffect(() => {
    fetchAddonsForCategory(categoryId ?? null).then(setAvailable);
  }, [categoryId]);

  if (available.length === 0) return null;

  const selectedNames = new Set(selected.map((a) => a.name));

  const toggle = (addon: { name: string; price: number }) => {
    const next = selectedNames.has(addon.name)
      ? selected.filter((a) => a.name !== addon.name)
      : [...selected, { name: addon.name, price: addon.price }];
    updateItemAddons(cartKey, next);
  };

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200"
        style={{
          background: 'rgba(49,27,146,0.06)',
          border: '1px dashed rgba(49,27,146,0.25)',
          color: '#311B92',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.12)';
          (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(49,27,146,0.4)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.06)';
          (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(49,27,146,0.25)';
        }}
      >
        <span className="flex items-center gap-1.5">
          <Plus className="h-3 w-3" />
          Add extras
          {selected.length > 0 && (
            <span
              className="ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none"
              style={{ background: '#311B92', color: '#fff' }}
            >
              {selected.length}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="mt-1 overflow-hidden rounded-lg"
          style={{ border: '1px solid rgba(49,27,146,0.15)', background: '#F9F9F9' }}
        >
          {available.map((addon) => {
            const checked = selectedNames.has(addon.name);
            return (
              <button
                key={addon.name}
                type="button"
                onClick={() => toggle(addon)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-sm transition"
                style={{
                  background: checked ? 'rgba(49,27,146,0.08)' : 'transparent',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    checked ? 'rgba(49,27,146,0.12)' : 'rgba(49,27,146,0.04)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = checked
                    ? 'rgba(49,27,146,0.08)'
                    : 'transparent';
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded transition-colors"
                    style={{
                      border: checked ? '2px solid #311B92' : '2px solid rgba(49,27,146,0.3)',
                      background: checked ? '#311B92' : 'transparent',
                    }}
                  >
                    {checked && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                  </div>
                  <span style={{ color: checked ? '#311B92' : '#1A237E', fontWeight: 600 }}>
                    {addon.name}
                  </span>
                </div>
                <span className="ml-3 flex-shrink-0 text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>
                  {addon.price === 0 ? (
                    <span style={{ color: '#16A34A' }}>Free</span>
                  ) : (
                    `+L.E. ${addon.price.toFixed(2)}`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main CartDrawer ──────────────────────────────────────────────────────────
export function CartDrawer() {
  const {
    items,
    isOpen,
    setCartOpen,
    removeItem,
    updateQty,
    subtotal,
    discountTotal,
    total,
    deliveryFee,
    clearCart,
  } = useCartStore();

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 transition-opacity"
        style={{ background: 'rgba(26,35,126,0.35)', backdropFilter: 'blur(4px)' }}
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer */}
      <div
        className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-hidden flex flex-col"
        style={{
          background: '#FFFFFF',
          borderLeft: '1.5px solid rgba(49,27,146,0.15)',
          boxShadow: '-10px 0 40px rgba(49,27,146,0.15)',
        }}
      >
        {/* ── Header ── */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{
            background: '#F9F9F9',
            borderBottom: '1px solid rgba(49,27,146,0.12)',
          }}
        >
          <h2
            className="flex items-center gap-2 font-bold"
            style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif', fontSize: 18 }}
          >
            <ShoppingBag className="h-5 w-5" style={{ color: '#311B92' }} />
            Your Cart
            {items.length > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-bold"
                style={{ background: '#FFD54F', color: '#311B92' }}
              >
                {items.reduce((s, i) => s + i.qty, 0)}
              </span>
            )}
          </h2>
          <button
            onClick={() => setCartOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full transition-all"
            style={{ color: '#1A237E' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.08)';
              (e.currentTarget as HTMLButtonElement).style.color = '#311B92';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              (e.currentTarget as HTMLButtonElement).style.color = '#1A237E';
            }}
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── Items ── */}
        <div className="flex-1 overflow-y-auto px-4 py-4" style={{ background: '#F9F9F9' }}>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4" style={{ color: 'rgba(26,35,126,0.5)' }}>
              <div
                className="flex h-20 w-20 items-center justify-center rounded-full"
                style={{ background: 'rgba(49,27,146,0.06)', border: '1px solid rgba(49,27,146,0.15)' }}
              >
                <ShoppingBag className="h-9 w-9" style={{ color: '#311B92' }} />
              </div>
              <p className="text-base font-semibold" style={{ color: '#1A237E' }}>Your cart is empty</p>
              <p className="text-xs" style={{ color: 'rgba(26,35,126,0.6)' }}>Add some cosmic burgers 🪐</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const cartKey = item._cart_key ?? item.id;
                const varDelta = item.variation_price_delta ?? 0;
                const addonTotal = (item.selected_addons ?? []).reduce((s, a) => s + a.price, 0);
                const unitPrice = item.base_price + varDelta + addonTotal;
                const unitDiscount = (item.base_price * item.discount_percentage) / 100;
                const itemTotal = (unitPrice - unitDiscount) * item.qty;

                return (
                  <li
                    key={cartKey}
                    className="rounded-xl p-3"
                    style={{
                      background: '#FFFFFF',
                      border: '1.5px solid rgba(49,27,146,0.12)',
                      boxShadow: '0 2px 8px rgba(49,27,146,0.04)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-16 w-16 flex-shrink-0 rounded-lg object-cover"
                          style={{ border: '1px solid rgba(49,27,146,0.15)' }}
                        />
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="font-bold leading-tight truncate" style={{ color: '#1A237E' }}>
                          {item.name}
                        </p>

                        {(item.selected_variation || (item.selected_addons?.length ?? 0) > 0) && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {item.selected_variation && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                                style={{
                                  background: 'rgba(49,27,146,0.08)',
                                  border: '1px solid rgba(49,27,146,0.2)',
                                  color: '#311B92',
                                }}
                              >
                                {item.selected_variation}
                              </span>
                            )}
                            {item.selected_addons?.map((a) => (
                              <span
                                key={a.name}
                                className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                                style={{
                                  background: '#FFD54F',
                                  color: '#311B92',
                                }}
                              >
                                + {a.name}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.discount_percentage > 0 && (
                          <p className="mt-0.5 text-xs font-semibold" style={{ color: '#16A34A' }}>
                            {item.discount_percentage}% off
                          </p>
                        )}

                        <p className="mt-1 text-sm font-extrabold" style={{ color: '#311B92' }}>
                          L.E. {itemTotal.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <button
                          onClick={() => removeItem(cartKey)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg transition"
                          style={{ color: 'rgba(229,57,53,0.7)' }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(229,57,53,0.1)';
                            (e.currentTarget as HTMLButtonElement).style.color = '#E53935';
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                            (e.currentTarget as HTMLButtonElement).style.color = 'rgba(229,57,53,0.7)';
                          }}
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-1">
                          {(['−', '+'] as const).map((symbol, idx) => (
                            <button
                              key={symbol}
                              onClick={() => updateQty(cartKey, item.qty + (idx === 0 ? -1 : 1))}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold transition-all"
                              style={{
                                border: '1px solid rgba(49,27,146,0.25)',
                                color: '#311B92',
                                background: 'transparent',
                              }}
                              onMouseEnter={(e) => {
                                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.1)';
                              }}
                              onMouseLeave={(e) => {
                                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                              }}
                              aria-label={idx === 0 ? 'Decrease quantity' : 'Increase quantity'}
                            >
                              {idx === 0 ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                            </button>
                          ))}
                        </div>
                        <span className="w-7 text-center text-sm font-bold" style={{ color: '#1A237E' }}>
                          {item.qty}
                        </span>
                      </div>
                    </div>

                    {/* DB-driven addon dropdown (category-specific + global) */}
                    <AddonDropdown
                      cartKey={cartKey}
                      categoryId={item.category_id}
                      selected={item.selected_addons ?? []}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ── Footer ── */}
        {items.length > 0 && (
          <div
            className="px-5 py-4 space-y-3"
            style={{
              borderTop: '1.5px solid rgba(49,27,146,0.12)',
              background: '#FFFFFF',
            }}
          >
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between font-medium" style={{ color: 'rgba(26,35,126,0.7)' }}>
                <span>Subtotal</span>
                <span>L.E. {subtotal().toFixed(2)}</span>
              </div>
              {discountTotal() > 0 && (
                <div className="flex justify-between font-semibold" style={{ color: '#16A34A' }}>
                  <span>Discount</span>
                  <span>−L.E. {discountTotal().toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-medium" style={{ color: 'rgba(26,35,126,0.7)' }}>
                <span>Delivery</span>
                <span>L.E. {deliveryFee.toFixed(2)}</span>
              </div>
            </div>

            <div
              className="flex justify-between pt-3 text-lg font-bold"
              style={{
                borderTop: '1px solid rgba(49,27,146,0.12)',
                color: '#311B92',
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 18,
              }}
            >
              <span>Total</span>
              <span>L.E. {total().toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="flex h-12 w-full items-center justify-center rounded-full text-base font-bold text-white transition-all duration-300"
              style={{
                background: '#E53935',
                boxShadow: '0 0 16px rgba(229,57,53,0.4)',
                fontFamily: 'Inter, sans-serif',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.background = '#C62828';
                (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                  '0 0 24px rgba(229,57,53,0.6)';
                (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.background = '#E53935';
                (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                  '0 0 16px rgba(229,57,53,0.4)';
                (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
              }}
            >
              🚀 Proceed to Checkout
            </Link>

            <button
              onClick={clearCart}
              className="w-full text-center text-xs py-1 font-medium transition"
              style={{ color: 'rgba(26,35,126,0.5)' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#E53935'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(26,35,126,0.5)'; }}
            >
              Clear cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}
