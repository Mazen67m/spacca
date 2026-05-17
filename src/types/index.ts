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
}

// ---- Cart Item (shopping cart) — separate from OrderItem ----

export interface CartItem {
  id: string;                     // Menu item ID
  name: string;
  qty: number;
  base_price: number;             // Current base price
  discount_percentage: number;    // Always 0-100 (DB DEFAULT 0)
  image_url?: string | null;      // For cart display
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
