'use client';

import * as React from 'react';
import { startShift, endShift } from '@/lib/actions/shifts';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { Shift } from '@/types';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

interface ShiftControlsProps {
  activeShift: Shift | null;
  orderStats?: { count: number; revenue: number };
}

export function ShiftControls({ activeShift, orderStats }: ShiftControlsProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [showEndConfirm, setShowEndConfirm] = React.useState(false);
  const [undeliveredCount, setUndeliveredCount] = React.useState(0);
  const [endFormData, setEndFormData] = React.useState<FormData | null>(null);

  const handleStartShift = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const res = await startShift(formData);
      if (!res.success) throw new Error(res.error);
      toast.success('Shift started! You can now accept orders.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndShift = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    if (!activeShift) return;

    try {
      const formData = new FormData(e.currentTarget);
      const res = await endShift(activeShift.id, formData);

      if (!res.success && res.error === 'undelivered') {
        setUndeliveredCount(res.undeliveredCount || 0);
        setEndFormData(formData);
        setShowEndConfirm(true);
        setIsLoading(false);
        return;
      }

      if (!res.success) throw new Error(res.error);
      toast.success('Shift ended. Check Reports for the summary.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForceEndShift = async () => {
    if (!activeShift || !endFormData) return;
    setIsLoading(true);
    try {
      endFormData.set('force_end', 'true');
      const res = await endShift(activeShift.id, endFormData);
      if (!res.success) throw new Error(res.error);
      toast.success('Shift force-ended.');
      setShowEndConfirm(false);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const startedTime = activeShift
    ? new Date(activeShift.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  if (!activeShift) {
    return (
      <>
        <div className="rounded-2xl border-2 p-6" style={{ background: '#FFD54F', borderColor: '#FFC107' }}>
          <div className="mb-4 flex items-center gap-3">
            <AlertTriangle className="h-6 w-6" style={{ color: '#311B92' }} />
            <div>
              <h2 className="text-xl font-bold" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>No Active Shift</h2>
              <p className="text-sm font-semibold" style={{ color: '#311B92' }}>Orders cannot be accepted until you start a shift.</p>
            </div>
          </div>

          <form onSubmit={handleStartShift} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                name="opening_cash"
                type="number"
                step="0.01"
                min="0"
                label="Opening Cash (L.E.)"
                placeholder="0.00"
                required
              />
              <Input name="notes" label="Notes (optional)" placeholder="e.g. Morning shift" />
            </div>
            <Button type="submit" isLoading={isLoading} className="w-full sm:w-auto">
              Start Shift →
            </Button>
          </form>
        </div>

        <ConfirmDialog
          isOpen={showEndConfirm}
          onClose={() => setShowEndConfirm(false)}
          onConfirm={handleForceEndShift}
          title="End Shift with Undelivered Orders?"
          message={`There are ${undeliveredCount} order(s) that have not been delivered yet. Are you sure you want to end the shift?`}
          isDestructive
          isLoading={isLoading}
        />
      </>
    );
  }

  return (
    <>
      <div className="rounded-2xl border-2 p-6" style={{ background: '#FFFFFF', borderColor: 'rgba(49,27,146,0.18)', boxShadow: '0 4px 16px rgba(49,27,146,0.06)' }}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6" style={{ color: '#16A34A' }} />
            <div>
              <h2 className="text-xl font-bold" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>Shift Active</h2>
              <p className="text-sm font-semibold" style={{ color: 'rgba(26,35,126,0.7)' }}>Started at {startedTime} — Opening cash: L.E. {activeShift.opening_cash.toFixed(2)}</p>
            </div>
          </div>
          {orderStats && (
            <div className="hidden sm:flex gap-6 text-center">
              <div>
                <div className="text-2xl font-bold" style={{ color: '#1A237E', fontFamily: 'Fredoka One, sans-serif' }}>{orderStats.count}</div>
                <div className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>Orders</div>
              </div>
              <div>
                <div className="text-2xl font-bold" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>L.E. {orderStats.revenue.toFixed(2)}</div>
                <div className="text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.6)' }}>Revenue</div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleEndShift} className="mt-4 border-t pt-4 space-y-4" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
          <div className="grid grid-cols-2 gap-4">
            <Input
              name="closing_cash"
              type="number"
              step="0.01"
              min="0"
              label="Closing Cash (L.E.)"
              placeholder="0.00"
              required
            />
            <Input name="end_notes" label="End Notes (optional)" placeholder="e.g. Busy night" />
          </div>
          <Button type="submit" variant="danger" isLoading={isLoading} className="w-full sm:w-auto">
            End Shift ✕
          </Button>
        </form>
      </div>

      <ConfirmDialog
        isOpen={showEndConfirm}
        onClose={() => setShowEndConfirm(false)}
        onConfirm={handleForceEndShift}
        title={`End Shift with ${undeliveredCount} Undelivered Order(s)?`}
        message={`There are ${undeliveredCount} order(s) still in progress. Ending the shift will keep them in the system but mark the shift as closed. Continue?`}
        isDestructive
        isLoading={isLoading}
      />
    </>
  );
}

