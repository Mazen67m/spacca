// ============================================
// SPACCA — Global TypeScript Type Definitions
// ============================================

// ---- Database Row Types (mirror Supabase schema) ----

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;    // Optional category description
  display_order: number;
  is_active: boolean;             // Added: hide categories without deleting
  created_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  slug: string;                   // Required: used for /menu/[slug] routing
  description: string | null;
  base_price: number;
  image_url: string | null;
  is_available: boolean;
  display_order: number;
  is_featured?: boolean;
  featured_until?: string | null;
  discount_percentage: number;    // Always 0-100 (DB DEFAULT 0)
  preparation_time?: number;      // minutes
  options?: MenuItemOptions | null; // Customisation JSONB
  created_at: string;
  // Joined field (only present on product detail page fetch)
  category?: { name: string; slug: string } | null;
}

export interface Order {
  id: string;
  order_number: string; // Human-readable order number (e.g., ORD-001234)
  customer_name: string;
  customer_phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number; // Sum of item prices before discounts
  discount_total: number; // Total discount amount
  delivery_fee: number; // Delivery charge
  total_price: number; // Final amount
  status: OrderStatus;
  payment_status: 'unpaid' | 'paid';
  notes?: string | null;
  shift_id?: string; // Which delivery shift this order belongs to
  delivery_personnel_id?: string | null;
  printed_at?: string | null;
  ready_at?: string | null;
  delivered_at?: string | null;
  assigned_at?: string | null;
  created_at: string;
}

// ---- Order Item (line item in order) ----

export interface OrderItem {
  id: string; // Menu item ID
  name: string;
  qty: number;
  base_price: number; // Unit price at time of order
  discount?: number; // Discount amount (not percentage)
  final_price?: number; // Price after discount
  selected_variation?: string | null;     // e.g. "Large"
  selected_addons?: CartItemAddon[];      // e.g. [{ name: "Extra Cheese", price: 5 }]
}

// ---- Cart Item Addon ----

export interface CartItemAddon {
  name: string;   // e.g. "Extra Cheese"
  price: number;  // e.g. 5.00
}

// ---- Cart Item (shopping cart) — separate from OrderItem ----

export interface CartItem {
  id: string;                     // Menu item ID
  name: string;
  qty: number;
  base_price: number;             // Base price of the item (before variation delta & addons)
  discount_percentage: number;    // Always 0-100 (DB DEFAULT 0)
  image_url?: string | null;      // For cart display
  category_id?: string | null;    // Used to fetch category-specific + global addons
  selected_variation?: string | null;     // e.g. "Large"
  variation_price_delta?: number;         // Price delta from the chosen variation
  selected_addons?: CartItemAddon[];      // Currently selected add-ons
  available_addons?: AddonOption[];       // Full list of add-ons the product supports (legacy JSONB)
  _cart_key?: string;             // Internal unique key: id + variation label
}


export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';

// ---- Images ----

export interface ProductImage {
  id: string;
  menu_item_id: string;
  image_url: string;
  alt_text?: string;
  display_order: number;
  created_at: string;
}

// ---- Product Customisation Options (stored as JSONB in menu_items.options) ----

export interface VariationOption {
  label: string;        // e.g. "Large"
  price_delta: number;  // Amount to add/subtract from base_price, e.g. 10.00 or -5.00
}

export interface VariationGroup {
  name: string;               // e.g. "Size"
  options: VariationOption[]; // Radio-style choices
}

export interface AddonOption {
  name: string;   // e.g. "Extra Cheese"
  price: number;  // Flat addition to item price, 0 for free modifications
}

export interface MenuItemOptions {
  variations?: VariationGroup[];  // Optional variation groups (radio select)
  addons?: AddonOption[];         // Optional add-ons (multi-select)
}

// ---- Delivery ----

export interface DeliveryPerson {
  id: string;
  name: string;
  phone: string;
  vehicle: string; // e.g., "Bike", "Scooter", "Car"
  is_active: boolean;
  created_at: string;
}

export interface Shift {
  id: string;
  shift_date: string;            // DATE, e.g. "2026-05-15"
  started_at: string;            // TIMESTAMPTZ
  ended_at: string | null;       // null while shift is active
  started_by: string | null;     // admin email
  ended_by: string | null;       // admin email
  opening_cash: number;
  closing_cash: number | null;   // null until shift ends
  notes: string | null;
  is_active: boolean;
  created_at: string;
}

// ---- Composed Types (for frontend display) ----

export interface CategoryWithItems extends Category {
  items: MenuItem[];
}

export interface MenuItemWithImages extends MenuItem {
  images: ProductImage[];
  options?: MenuItemOptions | null;  // Customisation options from DB
}

export interface OrderWithDelivery extends Order {
  delivery_person?: DeliveryPerson;
  shift?: Shift;
}

// ---- Checkout ----

export interface CheckoutFormData {
  customerName: string;
  customerPhone: string;          // Added: required by CheckoutForm + createOrder
  address: string;
  notes?: string;                 // Added: optional delivery instructions
}

// ---- Server Action Responses ----

export interface ActionResult {
  success: boolean;
  error?: string;
}

export interface CreateOrderResult extends ActionResult {
  orderId?: string;
  orderNumber?: string;
}

export interface UpdateOrderStatusResult extends ActionResult {
  newStatus?: OrderStatus;
}
