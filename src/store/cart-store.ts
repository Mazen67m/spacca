import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, CartItemAddon } from '@/types';

// ============================================
// SPACCA — Cart State (Zustand + localStorage)
// ============================================

// Build a unique cart key so the same product in different variations
// becomes a separate line item (e.g. Pizza - Small vs Pizza - Large)
function buildCartKey(id: string, selectedVariation?: string | null): string {
  return selectedVariation ? `${id}::${selectedVariation}` : id;
}

// Effective unit price = base_price + variation_price_delta + sum(addon prices)
function effectiveUnitPrice(item: CartItem): number {
  const varDelta = item.variation_price_delta ?? 0;
  const addonTotal = (item.selected_addons ?? []).reduce((s, a) => s + a.price, 0);
  return item.base_price + varDelta + addonTotal;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  deliveryFee: number;

  // --- Mutating Actions ---
  addItem: (item: Omit<CartItem, 'qty' | '_cart_key'>) => void;
  removeItem: (cartKey: string) => void;
  updateQty: (cartKey: string, qty: number) => void;
  updateItemAddons: (cartKey: string, addons: CartItemAddon[]) => void;
  clearCart: () => void;

  // --- Drawer Actions ---
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;

  // --- Derived Values (computed inline) ---
  subtotal: () => number;
  discountTotal: () => number;
  total: () => number;
  totalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      deliveryFee: 2.99,

      addItem: (item) =>
        set((state) => {
          const cartKey = buildCartKey(item.id, item.selected_variation);
          const itemWithKey: CartItem = { ...item, qty: 1, _cart_key: cartKey };

          const existing = state.items.find((i) => i._cart_key === cartKey);
          if (existing) {
            // Same product + same variation → increment qty
            return {
              items: state.items.map((i) =>
                i._cart_key === cartKey ? { ...i, qty: i.qty + 1 } : i
              ),
            };
          }
          // New combination → append with qty 1
          return { items: [...state.items, itemWithKey] };
        }),

      removeItem: (cartKey) =>
        set((state) => ({
          items: state.items.filter((i) => (i._cart_key ?? i.id) !== cartKey),
        })),

      updateQty: (cartKey, qty) =>
        set((state) => {
          if (qty <= 0) {
            return { items: state.items.filter((i) => (i._cart_key ?? i.id) !== cartKey) };
          }
          return {
            items: state.items.map((i) =>
              (i._cart_key ?? i.id) === cartKey ? { ...i, qty } : i
            ),
          };
        }),

      updateItemAddons: (cartKey, addons) =>
        set((state) => ({
          items: state.items.map((i) =>
            (i._cart_key ?? i.id) === cartKey
              ? { ...i, selected_addons: addons }
              : i
          ),
        })),

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      setCartOpen: (open) => set({ isOpen: open }),

      // Subtotal: sum of (base_price + variation_delta + addons) × qty — before discount
      subtotal: () =>
        get().items.reduce((sum, i) => sum + effectiveUnitPrice(i) * i.qty, 0),

      // Discount applies only to the base_price portion (not to addons/variation upcharges)
      discountTotal: () =>
        get().items.reduce(
          (sum, i) =>
            sum + (i.base_price * i.discount_percentage * i.qty) / 100,
          0
        ),

      // Grand total: subtotal - discount + delivery fee
      total: () => get().subtotal() - get().discountTotal() + get().deliveryFee,

      // Total item count (sum of all qtys)
      totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    {
      name: 'spacca-cart',        // localStorage key
      partialize: (state) => ({ items: state.items }), // Only persist items, NOT isOpen
    }
  )
);
