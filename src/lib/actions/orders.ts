'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { CartItem, Order, OrderStatus, CreateOrderResult, UpdateOrderStatusResult } from '@/types';

interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  address: string;
  items: CartItem[];
  deliveryFee: number;
  notes?: string;
}

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

function isValidOrderStatus(status: string): status is OrderStatus {
  return VALID_ORDER_STATUSES.includes(status as OrderStatus);
}

function generateOrderNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');
  return `ORD-${timestamp}${random}`;
}

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResult> {
  // ── Input validation ─────────────────────────────────────────────────────────
  const customerName = payload.customerName?.trim();
  const customerPhone = payload.customerPhone?.trim();
  const address = payload.address?.trim();

  if (!customerName) return { success: false, error: 'Customer name is required.' };
  if (!customerPhone) return { success: false, error: 'Customer phone is required.' };
  if (!address) return { success: false, error: 'Delivery address is required.' };
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return { success: false, error: 'Cart is empty.' };
  }

  // ── Validate cart items ──────────────────────────────────────────────────────
  for (const item of payload.items) {
    if (!item.id || typeof item.id !== 'string') {
      return { success: false, error: 'Invalid item ID.' };
    }
    if (item.qty <= 0 || !Number.isInteger(item.qty)) {
      return { success: false, error: 'Invalid item quantity.' };
    }
    if (item.base_price < 0 || !Number.isFinite(item.base_price)) {
      return { success: false, error: 'Invalid item price.' };
    }
  }

  const supabase = await createSupabaseServerClient();

  // ── IP Rate Limiting: 1 order per IP per 30 minutes ─────────────────────────
  const { headers } = await import('next/headers');
  const headersList = await headers();
  const clientIp =
    headersList.get('x-forwarded-for')?.split(',')[0].trim() ||
    headersList.get('x-real-ip') ||
    'unknown';

  if (clientIp !== 'unknown') {
    const windowStart = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('customer_ip', clientIp)
      .gte('created_at', windowStart)
      .not('status', 'eq', 'cancelled');

    if ((count ?? 0) > 0) {
      return {
        success: false,
        error: 'You already have an active order. Please wait 10 minutes before placing another order.',
      };
    }
  }

  // ── Get active shift ─────────────────────────────────────────────────────────
  const { data: activeShift, error: shiftError } = await supabase
    .from('shifts')
    .select('id')
    .eq('is_active', true)
    .single();

  if (shiftError || !activeShift) {
    return { success: false, error: 'No active shift. Please start a shift first.' };
  }


  // Server-side price calculation (includes variation deltas + addon prices)
  const subtotal = payload.items.reduce((sum, item) => {
    const varDelta = item.variation_price_delta ?? 0;
    const addonSum = (item.selected_addons ?? []).reduce((a, b) => a + b.price, 0);
    return sum + (item.base_price + varDelta + addonSum) * item.qty;
  }, 0);

  const discountTotal = payload.items.reduce(
    (sum, item) =>
      sum + (item.base_price * item.discount_percentage * item.qty) / 100,
    0
  );

  const totalPrice = subtotal - discountTotal + payload.deliveryFee;

  if (totalPrice <= 0) {
    return { success: false, error: 'Order total must be greater than zero.' };
  }

  // Format items for JSONB — embed variation + add-on details so kitchen sees customisations
  const orderItems = payload.items.map((item) => {
    const varDelta = item.variation_price_delta ?? 0;
    const addonSum = (item.selected_addons ?? []).reduce((a, b) => a + b.price, 0);
    const unitPrice = item.base_price + varDelta + addonSum;
    const unitDiscount = (item.base_price * item.discount_percentage) / 100;
    return {
      id: item.id,
      name: item.name,
      qty: item.qty,
      base_price: item.base_price,
      discount: unitDiscount,
      final_price: unitPrice - unitDiscount,
      selected_variation: item.selected_variation ?? null,
      selected_addons: item.selected_addons ?? [],
    };
  });

  const orderNumber = generateOrderNumber();

  const { data, error } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      shift_id: activeShift.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      address,
      items: orderItems,
      subtotal,
      delivery_fee: payload.deliveryFee,
      discount_total: discountTotal,
      total_price: totalPrice,
      notes: payload.notes || null,
      status: 'pending',
      payment_status: 'unpaid',
      customer_ip: clientIp,
    })
    .select('id')
    .single();

  if (error) {
    return { success: false, error: `Failed to place order: ${error.message}` };
  }

  return { success: true, orderId: data.id, orderNumber };
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: string
): Promise<UpdateOrderStatusResult> {
  // Validate order ID is a valid UUID
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(orderId)) {
    return { success: false, error: 'Invalid order ID.' };
  }

  // Validate status against allowed values
  if (!isValidOrderStatus(newStatus)) {
    return {
      success: false,
      error: `Invalid order status. Must be one of: ${VALID_ORDER_STATUSES.join(', ')}`,
    };
  }

  const supabase = await createSupabaseServerClient();

  const updateData: any = { status: newStatus };

  // Set timestamps based on status
  if (newStatus === 'ready') updateData.ready_at = new Date().toISOString();
  if (newStatus === 'delivered') {
    updateData.delivered_at = new Date().toISOString();
    // NOTE: payment_status stays 'unpaid' — cash is collected separately by admin
  }

  const { error } = await supabase
    .from('orders')
    .update(updateData)
    .eq('id', orderId);

  if (error) {
    return { success: false, error: `Failed to update order: ${error.message}` };
  }

  return { success: true, newStatus };
}

export async function assignDelivery(
  orderId: string,
  deliveryPersonId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  const { error: orderError } = await supabase
    .from('orders')
    .update({
      delivery_personnel_id: deliveryPersonId,
      status: 'out_for_delivery',
      assigned_at: new Date().toISOString(),
    })
    .eq('id', orderId);

  if (orderError) {
    return { success: false, error: orderError.message };
  }

  // NOTE: We intentionally do NOT set rider status to 'busy' here.
  // Riders can carry multiple simultaneous orders. The admin manually
  // controls rider status from the Deliveries page.

  return { success: true };
}

export async function cancelOrder(
  orderId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from('orders')
    .update({ 
      status: 'cancelled',
      notes: reason ? `Cancelled: ${reason}` : 'Cancelled by admin'
    })
    .eq('id', orderId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function markOrderPaid(
  orderId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from('orders')
    .update({ payment_status: 'paid' })
    .eq('id', orderId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}


export async function fetchAdminActiveOrders(): Promise<any[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      delivery_personnel:delivery_personnel_id(*)
    `)
    .in('status', ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'])
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch active orders: ${error.message}`);
  return data || [];
}

export async function markOrderPrinted(orderId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from('orders')
    .update({ printed_at: new Date().toISOString() })
    .eq('id', orderId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function fetchTodayOrders(): Promise<Order[]> {
  const supabase = await createSupabaseServerClient();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .gte('created_at', today.toISOString())
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch today's orders: ${error.message}`);
  return (data as Order[]) || [];
}

export async function fetchActiveOrders(): Promise<Order[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .in('status', ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'])
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch active orders: ${error.message}`);
  return (data as Order[]) || [];
}
