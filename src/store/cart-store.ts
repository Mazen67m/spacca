import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/types';

// ============================================
// SPACCA — Cart State (Zustand + localStorage)
// ============================================

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  deliveryFee: number;

  // --- Mutating Actions ---
  addItem: (item: Omit<CartItem, 'qty'>) => void;
  removeItem: (itemId: string) => void;
  updateQty: (itemId: string, qty: number) => void;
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
          const existing = state.items.find((i) => i.id === item.id);
          if (existing) {
            // Increment qty if item already in cart
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, qty: i.qty + 1 } : i
              ),
            };
          }
          // New item — append with qty 1
          return { items: [...state.items, { ...item, qty: 1 }] };
        }),

      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
        })),

      updateQty: (itemId, qty) =>
        set((state) => {
          // qty <= 0 means remove from cart entirely
          if (qty <= 0) {
            return { items: state.items.filter((i) => i.id !== itemId) };
          }
          return {
            items: state.items.map((i) =>
              i.id === itemId ? { ...i, qty } : i
            ),
          };
        }),

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      setCartOpen: (open) => set({ isOpen: open }),

      // Subtotal before discounts
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.base_price * i.qty, 0),

      // Total discount amount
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

