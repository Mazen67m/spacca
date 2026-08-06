'use client';

import { useState, useMemo } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import type { MenuItemWithImages, CartItemAddon } from '@/types';
import toast from 'react-hot-toast';

interface Props {
  item: MenuItemWithImages;
}

export function AddToCartButton({ item }: Props) {
  const addItem = useCartStore((state) => state.addItem);

  const hasVariations = (item.options?.variations?.length ?? 0) > 0;
  const hasAddons = (item.options?.addons?.length ?? 0) > 0;
  const hasOptions = hasVariations || hasAddons;

  const [selectedVariations, setSelectedVariations] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {};
    item.options?.variations?.forEach((group) => {
      if (group.options.length > 0) {
        defaults[group.name] = group.options[0].label;
      }
    });
    return defaults;
  });

  const [selectedAddonNames, setSelectedAddonNames] = useState<Set<string>>(new Set());

  const toggleAddon = (name: string) => {
    setSelectedAddonNames((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  const { variationLabel, variationDelta } = useMemo(() => {
    let label = '';
    let delta = 0;
    item.options?.variations?.forEach((group) => {
      const chosen = selectedVariations[group.name];
      const opt = group.options.find((o) => o.label === chosen);
      if (opt) {
        label = label ? `${label} / ${opt.label}` : opt.label;
        delta += opt.price_delta;
      }
    });
    return { variationLabel: label, variationDelta: delta };
  }, [selectedVariations, item.options]);

  const selectedAddons: CartItemAddon[] = useMemo(() => {
    return (item.options?.addons ?? [])
      .filter((a) => selectedAddonNames.has(a.name))
      .map((a) => ({ name: a.name, price: a.price }));
  }, [selectedAddonNames, item.options]);

  const addonTotal = selectedAddons.reduce((s, a) => s + a.price, 0);

  const discountedBase =
    item.base_price - (item.base_price * (item.discount_percentage || 0)) / 100;
  const effectivePrice = discountedBase + variationDelta + addonTotal;

  const handleAddToCart = () => {
    addItem({
      id: item.id,
      name: item.name,
      base_price: item.base_price,
      discount_percentage: item.discount_percentage,
      image_url: item.images?.[0]?.image_url || null,
      category_id: item.category_id || null,
      selected_variation: variationLabel || null,
      variation_price_delta: variationDelta,
      selected_addons: selectedAddons.length > 0 ? selectedAddons : undefined,
      available_addons: item.options?.addons ?? [],
    });

    toast.success(
      hasOptions
        ? `${item.name}${variationLabel ? ` (${variationLabel})` : ''} added 🪐`
        : `${item.name} added to cart 🪐`
    );
  };

  // Simple button (no customisation)
  if (!hasOptions) {
    return (
      <button
        onClick={handleAddToCart}
        id="add-to-cart-simple"
        className="flex w-full items-center justify-center gap-2 rounded-full text-lg font-bold text-white transition-all duration-300"
        style={{
          background: '#E53935',
          boxShadow: '0 0 16px rgba(229,57,53,0.4)',
          height: 52,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#C62828';
          (e.currentTarget as HTMLButtonElement).style.boxShadow =
            '0 0 24px rgba(229,57,53,0.6)';
          (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#E53935';
          (e.currentTarget as HTMLButtonElement).style.boxShadow =
            '0 0 16px rgba(229,57,53,0.4)';
          (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
        }}
      >
        <ShoppingBag className="h-5 w-5" />
        Add to Cart
      </button>
    );
  }

  // Full configurator UI
  return (
    <div className="space-y-5">
      {/* Variation Groups */}
      {item.options?.variations?.map((group) => (
        <div key={group.name}>
          <p
            className="mb-2 text-sm font-bold"
            style={{ color: '#1A237E', fontFamily: 'Inter, sans-serif' }}
          >
            {group.name}
          </p>
          <div className="flex flex-wrap gap-2">
            {group.options.map((opt) => {
              const isSelected = selectedVariations[group.name] === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() =>
                    setSelectedVariations((prev) => ({ ...prev, [group.name]: opt.label }))
                  }
                  className="relative flex flex-col items-center rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200"
                  style={
                    isSelected
                      ? {
                          border: '2px solid #311B92',
                          background: 'rgba(49,27,146,0.1)',
                          color: '#311B92',
                          boxShadow: '0 2px 8px rgba(49,27,146,0.15)',
                        }
                      : {
                          border: '1.5px solid rgba(49,27,146,0.2)',
                          background: '#FFFFFF',
                          color: 'rgba(26,35,126,0.7)',
                        }
                  }
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(49,27,146,0.4)';
                      (e.currentTarget as HTMLButtonElement).style.color = '#1A237E';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(49,27,146,0.2)';
                      (e.currentTarget as HTMLButtonElement).style.color = 'rgba(26,35,126,0.7)';
                    }
                  }}
                >
                  {isSelected && (
                    <Check
                      className="absolute -right-1.5 -top-1.5 h-4 w-4 rounded-full p-0.5 text-white"
                      style={{ background: '#311B92' }}
                    />
                  )}
                  <span>{opt.label}</span>
                  {opt.price_delta !== 0 && (
                    <span
                      className="mt-0.5 text-xs font-semibold"
                      style={{ color: isSelected ? '#311B92' : 'rgba(26,35,126,0.5)' }}
                    >
                      {opt.price_delta > 0
                        ? `+L.E. ${opt.price_delta.toFixed(2)}`
                        : `-L.E. ${Math.abs(opt.price_delta).toFixed(2)}`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Add-Ons */}
      {hasAddons && (
        <div>
          <p className="mb-2 text-sm font-bold" style={{ color: '#1A237E' }}>
            Add-Ons
          </p>
          <div
            className="space-y-2 rounded-xl p-3"
            style={{
              background: '#FFFFFF',
              border: '1.5px solid rgba(49,27,146,0.15)',
              boxShadow: '0 2px 8px rgba(49,27,146,0.04)',
            }}
          >
            {item.options!.addons!.map((addon) => {
              const checked = selectedAddonNames.has(addon.name);
              return (
                <label
                  key={addon.name}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 transition"
                  style={{ background: checked ? 'rgba(49,27,146,0.06)' : 'transparent' }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLLabelElement).style.background = 'rgba(49,27,146,0.04)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLLabelElement).style.background = checked
                      ? 'rgba(49,27,146,0.06)'
                      : 'transparent';
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded transition-colors"
                      style={{
                        border: checked ? '2px solid #311B92' : '2px solid rgba(49,27,146,0.3)',
                        background: checked ? '#311B92' : 'transparent',
                      }}
                    >
                      {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-sm font-semibold" style={{ color: '#1A237E' }}>
                      {addon.name}
                    </span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: 'rgba(26,35,126,0.6)' }}>
                    {addon.price === 0 ? (
                      <span style={{ color: '#16A34A' }}>Free</span>
                    ) : (
                      `+L.E. ${addon.price.toFixed(2)}`
                    )}
                  </span>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => toggleAddon(addon.name)}
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Live Price Preview + Add to Cart */}
      <div
        className="flex items-center gap-4 rounded-xl px-4 py-3"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(49,27,146,0.18)',
          boxShadow: '0 4px 14px rgba(49,27,146,0.06)',
        }}
      >
        <div className="flex-1">
          <p className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>
            Your price
          </p>
          <p
            className="text-xl font-extrabold"
            style={{
              color: '#311B92',
              fontSize: 20,
            }}
          >
            L.E. {effectivePrice.toFixed(2)}
          </p>
          {(variationDelta !== 0 || addonTotal > 0) && (
            <p className="text-xs mt-0.5 font-medium" style={{ color: 'rgba(26,35,126,0.5)' }}>
              Base L.E. {discountedBase.toFixed(2)}
              {variationDelta !== 0 && (
                <span>
                  {variationDelta > 0 ? ' +' : ' '}
                  L.E. {variationDelta.toFixed(2)} ({variationLabel})
                </span>
              )}
              {addonTotal > 0 && <span> + L.E. {addonTotal.toFixed(2)} add-ons</span>}
            </p>
          )}
        </div>
        <button
          onClick={handleAddToCart}
          id="add-to-cart-configured"
          className="flex items-center gap-2 rounded-full px-6 py-3 font-bold text-white whitespace-nowrap transition-all duration-300"
          style={{
            background: '#E53935',
            boxShadow: '0 0 16px rgba(229,57,53,0.4)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = '#C62828';
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              '0 0 24px rgba(229,57,53,0.6)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = '#E53935';
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              '0 0 16px rgba(229,57,53,0.4)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
          }}
        >
          <ShoppingBag className="h-5 w-5" />
          Add to Cart
        </button>
      </div>
    </div>
  );
}

