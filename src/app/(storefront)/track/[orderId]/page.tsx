import { createSupabaseServerClient } from '@/lib/supabase/server';
import { OrderTracker } from '@/components/storefront/OrderTracker';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface Props {
  params: Promise<{ orderId: string }>;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function TrackOrderPage({ params }: Props) {
  const { orderId } = await params;
  const supabase = await createSupabaseServerClient();

  // Accept both UUID (from success page link) and order_number (typed manually)
  const isUuid = UUID_REGEX.test(orderId);

  const { data: order } = await supabase
    .from('orders')
    .select('id, order_number, status, customer_name, created_at')
    .eq(isUuid ? 'id' : 'order_number', orderId)
    .single();

  if (!order) notFound();


  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="mb-6 text-center">
        <Link href="/" className="font-heading text-3xl font-bold text-brand-primary">SPACCA</Link>
        <p className="text-stone-500 text-sm mt-1">Order Tracking</p>
      </div>

      <div className="mb-4 rounded-xl bg-stone-50 border border-stone-200 px-4 py-3">
        <p className="text-sm text-stone-500">Tracking for <span className="font-semibold text-stone-900">{order.customer_name}</span></p>
      </div>

      <OrderTracker
        orderId={order.id}
        initialStatus={order.status}
        orderNumber={order.order_number}
      />
    </div>
  );
}
