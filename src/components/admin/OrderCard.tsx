'use client';

import * as React from 'react';
import { updateOrderStatus, cancelOrder, markOrderPrinted, markOrderPaid } from '@/lib/actions/orders';
import { openPrintView } from '@/lib/utils/printer';
import { formatTime } from '@/lib/utils/orders';
import { OrderTimer } from './OrderTimer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Printer, MapPin, Phone, User, CheckCircle2, PackageCheck, Banknote } from 'lucide-react';
import toast from 'react-hot-toast';

interface OrderCardProps {
  order: any;
  onAssignDelivery?: (orderId: string) => void;
}

export function OrderCard({ order, onAssignDelivery }: OrderCardProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = React.useState(false);
  const [isPaid, setIsPaid] = React.useState(order.payment_status === 'paid');

  const handleMarkPaid = async () => {
    setIsLoading(true);
    try {
      const res = await markOrderPaid(order.id);
      if (!res.success) throw new Error(res.error);
      setIsPaid(true);
      toast.success('Order marked as paid');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    setIsLoading(true);
    try {
      const res = await updateOrderStatus(order.id, newStatus);
      if (!res.success) throw new Error(res.error);
      toast.success(`Order marked as ${newStatus}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    setIsLoading(true);
    try {
      const res = await cancelOrder(order.id);
      if (!res.success) throw new Error(res.error);
      toast.success('Order cancelled');
      setIsCancelModalOpen(false);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = async () => {
    openPrintView(order);
    if (!order.printed_at) {
      await markOrderPrinted(order.id);
    }
  };

  return (
    <>
      <div className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all hover:shadow-md">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-stone-900">{order.order_number}</span>
            <OrderTimer createdAt={order.created_at} />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-stone-400">{formatTime(order.created_at)}</span>
            {/* Quick-print: always visible in header */}
            <button
              onClick={handlePrint}
              title="Print order"
              className="ml-1 rounded-md p-1.5 text-stone-400 transition hover:bg-stone-200 hover:text-stone-700"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Customer Details */}
        <div className="p-4 space-y-2 border-b border-stone-100">
          <div className="flex items-center gap-2 text-sm font-medium text-stone-900">
            <User className="h-4 w-4 text-stone-400" />
            {order.customer_name}
          </div>
          <div className="flex items-center gap-2 text-sm text-stone-600">
            <Phone className="h-4 w-4 text-stone-400" />
            {order.customer_phone || 'No phone'}
          </div>
          <div className="flex items-start gap-2 text-sm text-stone-600">
            <MapPin className="h-4 w-4 text-stone-400 mt-0.5 shrink-0" />
            <span className="line-clamp-2">{order.address}</span>
          </div>
        </div>

        {/* Order Items */}
        <div className="p-4 bg-stone-50/50 flex-1">
          <ul className="space-y-2 text-sm">
            {order.items.map((item: any) => (
              <li key={item.id} className="flex justify-between items-start gap-2">
                <span className="font-medium text-stone-900">
                  {item.qty}x {item.name}
                </span>
                <span className="text-stone-600 shrink-0">
                  ${(item.final_price * item.qty).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          
          {order.notes && (
            <div className="mt-3 rounded bg-yellow-50 p-2 text-xs text-yellow-800 border border-yellow-100">
              <span className="font-bold">Notes:</span> {order.notes}
            </div>
          )}
        </div>

        {/* Footer & Totals */}
        <div className="p-4 border-t border-stone-100 bg-white space-y-3">
          <div className="flex justify-between items-center font-bold text-stone-900">
            <span>Total</span>
            <div className="flex items-center gap-2">
              <span className="text-brand-primary">${order.total_price.toFixed(2)}</span>
              {/* Payment badge */}
              {isPaid ? (
                <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                  <CheckCircle2 className="h-3 w-3" /> Paid
                </span>
              ) : (
                <button
                  onClick={handleMarkPaid}
                  disabled={isLoading}
                  title="Mark cash as collected"
                  className="flex items-center gap-1 rounded-full border border-dashed border-stone-300 px-2 py-0.5 text-xs font-medium text-stone-500 transition hover:border-green-400 hover:bg-green-50 hover:text-green-700 disabled:opacity-50"
                >
                  <Banknote className="h-3 w-3" /> Collect Cash
                </button>
              )}
            </div>
          </div>

          {/* Delivery Personnel Badge if assigned */}
          {order.delivery_personnel && (
            <div className="flex items-center justify-between text-sm bg-stone-100 px-3 py-2 rounded-md">
              <span className="text-stone-600">Rider:</span>
              <span className="font-medium text-stone-900">{order.delivery_personnel.name}</span>
            </div>
          )}

          {/* Action Buttons based on status */}
          <div className="grid grid-cols-2 gap-2">
            {order.status === 'pending' && (
              <>
                <Button variant="danger" size="sm" isLoading={isLoading} onClick={() => setIsCancelModalOpen(true)}>Cancel</Button>
                <Button variant="primary" size="sm" isLoading={isLoading} onClick={() => handleUpdateStatus('confirmed')}>Confirm</Button>
              </>
            )}

            {order.status === 'confirmed' && (
              <>
                <Button variant="secondary" size="sm" onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-1" /> Print
                </Button>
                <Button variant="primary" size="sm" isLoading={isLoading} onClick={() => handleUpdateStatus('ready')}>
                  <PackageCheck className="h-4 w-4 mr-1" /> Ready
                </Button>
              </>
            )}

            {order.status === 'ready' && (
              <>
                <Button variant="secondary" size="sm" isLoading={isLoading} onClick={() => handleUpdateStatus('delivered')}>Pick Up</Button>
                <Button variant="primary" size="sm" onClick={() => onAssignDelivery?.(order.id)}>Assign Rider</Button>
              </>
            )}

            {order.status === 'out_for_delivery' && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  isLoading={isLoading}
                  onClick={() => handleUpdateStatus('delivered')}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" /> Delivered
                </Button>
                {/* Collect Cash = mark delivered + paid in one tap */}
                <button
                  disabled={isLoading || isPaid}
                  onClick={async () => {
                    setIsLoading(true);
                    await handleUpdateStatus('delivered');
                    const res = await markOrderPaid(order.id);
                    if (res.success) setIsPaid(true);
                    else toast.error(res.error || 'Failed to mark paid');
                    setIsLoading(false);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
                >
                  <Banknote className="h-4 w-4" />
                  {isPaid ? 'Collected' : 'Collect Cash'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancel}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${order.order_number}? This cannot be undone.`}
        isDestructive
        isLoading={isLoading}
      />
    </>
  );
}
