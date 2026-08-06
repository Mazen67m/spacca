'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { createOrder } from '@/lib/actions/orders';
import { fetchDeliveryZones, type DeliveryZone } from '@/lib/actions/settings';
import { CheckoutForm } from '@/components/storefront/CheckoutForm';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, discountTotal, clearCart, setCartOpen } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<DeliveryZone | null>(null);
  const [zonesLoading, setZonesLoading] = useState(true);
  // Prevents the empty-cart guard from firing after a successful order submit
  const orderPlacedRef = useRef(false);

  // Load delivery zones
  useEffect(() => {
    fetchDeliveryZones()
      .then(z => {
        const active = z.filter(zone => zone.is_active);
        setZones(active);
        if (active.length === 1) setSelectedZone(active[0]);
      })
      .finally(() => setZonesLoading(false));
  }, []);

  useEffect(() => {
    // Only redirect to home when cart empties naturally (not after order placement)
    if (items.length === 0 && !orderPlacedRef.current) {
      router.push('/');
    }
  }, [items.length, router]);

  const deliveryFee = selectedZone?.fee ?? 0;
  const discountAmt = items.reduce((s, i) => s + (i.base_price * i.discount_percentage * i.qty) / 100, 0);
  const subtotalAmt = items.reduce((s, i) => {
    const varDelta = i.variation_price_delta ?? 0;
    const addonSum = (i.selected_addons ?? []).reduce((a, b) => a + b.price, 0);
    return s + (i.base_price + varDelta + addonSum) * i.qty;
  }, 0);
  const total = subtotalAmt - discountAmt + deliveryFee;

  const handleSubmit = async (formData: {
    customerName: string;
    customerPhone: string;
    address: string;
    notes?: string;
  }) => {
    if (zones.length > 0 && !selectedZone) {
      setError('Please select a delivery zone.');
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await createOrder({
        ...formData,
        items,
        deliveryFee,
      });

      if (!result.success) {
        const errorMsg = result.error?.includes('No active shift')
          ? "We're currently not accepting orders. Please try again later."
          : result.error || 'Failed to place order';
        setError(errorMsg);
        setIsSubmitting(false);
        return;
      }

      // Set the flag BEFORE clearing the cart so the empty-cart guard is suppressed
      orderPlacedRef.current = true;
      clearCart();
      router.push(`/order-success?orderId=${result.orderId}&orderNumber=${result.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="mb-8 font-heading text-4xl font-bold text-brand-secondary">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Zone Picker */}
          {!zonesLoading && zones.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                📍 Delivery Zone
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {zones.map(zone => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
                      selectedZone?.id === zone.id
                        ? 'border-brand-primary bg-red-50 font-semibold text-brand-primary'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-brand-primary'
                    }`}
                  >
                    <span>{zone.name}</span>
                    <span className="font-bold">L.E. {zone.fee.toFixed(2)}</span>
                  </button>
                ))}
              </div>
              {!selectedZone && (
                <p className="mt-1 text-xs text-red-500">Please select a delivery zone to continue</p>
              )}
            </div>
          )}

          <CheckoutForm onSubmit={handleSubmit} isSubmitting={isSubmitting} error={error} />
        </div>

        {/* Order Summary */}
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-6 h-fit sticky top-6">
          <h2 className="mb-4 font-heading text-xl font-bold text-brand-secondary">Order Summary</h2>

          <div className="mb-6 space-y-3 border-b border-stone-200 pb-4">
            {items.map((item) => {
              const varDelta = item.variation_price_delta ?? 0;
              const addonTotal = (item.selected_addons ?? []).reduce((s, a) => s + a.price, 0);
              const unitPrice = item.base_price + varDelta + addonTotal;
              const unitDiscount = (item.base_price * item.discount_percentage) / 100;
              const itemTotal = (unitPrice - unitDiscount) * item.qty;
              return (
                <div key={item._cart_key ?? item.id} className="text-sm">
                  <div className="flex justify-between">
                    <span className="text-stone-600 font-medium">{item.name} × {item.qty}</span>
                    <span className="font-medium text-brand-secondary">L.E. {itemTotal.toFixed(2)}</span>
                  </div>
                  {/* Variation & add-on tags */}
                  {(item.selected_variation || (item.selected_addons?.length ?? 0) > 0) && (
                    <div className="mt-1 flex flex-wrap gap-1 pl-1">
                      {item.selected_variation && (
                        <span className="rounded-full bg-red-50 border border-red-100 px-2 py-0.5 text-xs font-medium text-brand-primary">
                          {item.selected_variation}
                        </span>
                      )}
                      {item.selected_addons?.map((a) => (
                        <span key={a.name} className="rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-xs text-stone-600">
                          + {a.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>L.E. {subtotalAmt.toFixed(2)}</span>
            </div>
            {discountAmt > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-L.E. {discountAmt.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>Delivery {selectedZone ? `(${selectedZone.name})` : ''}</span>
              <span>L.E. {deliveryFee.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-4 border-t border-stone-200 pt-4">
            <div className="flex justify-between font-heading text-lg font-bold text-brand-secondary">
              <span>Total</span>
              <span>L.E. {total.toFixed(2)}</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-stone-500">💵 Payment upon delivery (Cash on Delivery)</p>
        </div>
      </div>
    </div>
  );
}
