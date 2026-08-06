'use client';

import * as React from 'react';
import { updateOrderStatus, cancelOrder, markOrderPrinted, markOrderPaid } from '@/lib/actions/orders';
import { openKitchenPrintView, openCustomerPrintView } from '@/lib/utils/printer';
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

  // Manual reprint button (top-right of card) — prints customer receipt
  const handlePrint = async () => {
    openCustomerPrintView(order, order.delivery_fee > 0 ? 'delivery' : 'pickup');
    if (!order.printed_at) {
      await markOrderPrinted(order.id);
    }
  };

  return (
    <>
      <div
        className="flex flex-col overflow-hidden rounded-xl transition-all"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(49,27,146,0.15)',
          boxShadow: '0 4px 16px rgba(49,27,146,0.06)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-3.5 py-2.5"
          style={{
            background: '#F9F9F9',
            borderBottom: '1px solid rgba(49,27,146,0.12)',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="text-base font-bold"
              style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif', fontSize: 16 }}
            >
              {order.order_number}
            </span>
            <OrderTimer createdAt={order.created_at} />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>{formatTime(order.created_at)}</span>
            <button
              onClick={handlePrint}
              title="Print order"
              className="ml-1 rounded-md p-1.5 transition"
              style={{ color: 'rgba(26,35,126,0.6)' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = '#311B92'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(26,35,126,0.6)'; }}
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Customer Details */}
        <div className="p-4 space-y-2" style={{ borderBottom: '1px solid rgba(49,27,146,0.1)' }}>
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: '#1A237E' }}>
            <User className="h-4 w-4" style={{ color: '#311B92' }} />
            {order.customer_name}
          </div>
          <div className="flex items-center gap-2 text-sm font-medium" style={{ color: 'rgba(26,35,126,0.7)' }}>
            <Phone className="h-4 w-4" style={{ color: '#311B92' }} />
            {order.customer_phone || 'No phone'}
          </div>
          <div className="flex items-start gap-2 text-sm font-medium" style={{ color: 'rgba(26,35,126,0.7)' }}>
            <MapPin className="h-4 w-4 mt-0.5 shrink-0" style={{ color: '#311B92' }} />
            <span className="line-clamp-2">{order.address}</span>
          </div>
        </div>

        {/* Order Items */}
        <div className="p-4 flex-1" style={{ background: '#F9F9F9' }}>
          <ul className="space-y-2 text-sm">
            {order.items.map((item: any, idx: number) => (
              <li key={`${item.id}-${idx}`} className="space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <span className="font-bold" style={{ color: '#1A237E' }}>
                    {item.qty}x {item.name}
                  </span>
                  <span className="shrink-0 font-bold" style={{ color: '#311B92' }}>
                    L.E. {(item.final_price * item.qty).toFixed(2)}
                  </span>
                </div>
                {(item.selected_variation || item.selected_addons?.length > 0) && (
                  <div className="pl-4 flex flex-wrap gap-1">
                    {item.selected_variation && (
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-bold"
                        style={{
                          background: 'rgba(49,27,146,0.08)',
                          border: '1px solid rgba(49,27,146,0.2)',
                          color: '#311B92',
                        }}
                      >
                        {item.selected_variation}
                      </span>
                    )}
                    {item.selected_addons?.map((a: any) => (
                      <span
                        key={a.name}
                        className="rounded-full px-2 py-0.5 text-xs font-bold"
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
              </li>
            ))}
          </ul>

          {order.notes && (
            <div
              className="mt-3 rounded px-2.5 py-2 text-xs font-semibold"
              style={{
                background: '#FFD54F',
                color: '#311B92',
              }}
            >
              <span className="font-bold">Notes:</span> {order.notes}
            </div>
          )}
        </div>

        {/* Footer & Totals */}
        <div className="p-4 space-y-3" style={{ borderTop: '1px solid rgba(49,27,146,0.12)', background: '#FFFFFF' }}>
          <div className="flex justify-between items-center font-bold">
            <span style={{ color: '#1A237E' }}>Total</span>
            <div className="flex items-center gap-2">
              <span style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif', fontSize: 18 }}>
                L.E. {order.total_price.toFixed(2)}
              </span>
              {isPaid ? (
                <span
                  className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold"
                  style={{ background: 'rgba(22,163,74,0.12)', border: '1px solid rgba(22,163,74,0.3)', color: '#16A34A' }}
                >
                  <CheckCircle2 className="h-3 w-3" /> Paid
                </span>
              ) : (
                <button
                  onClick={handleMarkPaid}
                  disabled={isLoading}
                  title="Mark cash as collected"
                  className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold transition disabled:opacity-50"
                  style={{
                    border: '1.5px dashed #311B92',
                    color: '#311B92',
                    background: 'transparent',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.08)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                >
                  <Banknote className="h-3 w-3" /> Collect Cash
                </button>
              )}
            </div>
          </div>

          {/* Delivery Personnel Badge if assigned */}
          {order.delivery_personnel && (
            <div
              className="flex items-center justify-between text-sm rounded-lg px-3 py-2"
              style={{ background: 'rgba(49,27,146,0.06)', border: '1px solid rgba(49,27,146,0.15)' }}
            >
              <span style={{ color: 'rgba(26,35,126,0.6)', fontWeight: 600 }}>Rider:</span>
              <span className="font-bold" style={{ color: '#311B92' }}>{order.delivery_personnel.name}</span>
            </div>
          )}

          {/* Action Buttons based on status */}
          <div className="grid grid-cols-2 gap-2">
            {order.status === 'pending' && (
              <>
                <Button variant="danger" size="sm" isLoading={isLoading} onClick={() => setIsCancelModalOpen(true)}>Cancel</Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isLoading}
                  onClick={async () => {
                    await handleUpdateStatus('confirmed');
                    // Auto-print kitchen receipt (no prices)
                    openKitchenPrintView(order);
                    if (!order.printed_at) await markOrderPrinted(order.id);
                  }}
                >
                  Confirm
                </Button>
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
                <Button
                  variant="secondary"
                  size="sm"
                  isLoading={isLoading}
                  onClick={async () => {
                    await handleUpdateStatus('delivered');
                    // Auto-print customer pickup receipt (no delivery fee)
                    openCustomerPrintView(order, 'pickup');
                  }}
                >
                  Pick Up
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    // Auto-print customer delivery receipt before modal
                    openCustomerPrintView(order, 'delivery');
                    onAssignDelivery?.(order.id);
                  }}
                >
                  Assign Rider
                </Button>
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
                  className="flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold text-white transition disabled:opacity-60"
                  style={{ background: '#16A34A' }}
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

