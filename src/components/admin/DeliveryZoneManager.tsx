'use client';

import * as React from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Badge } from '@/components/ui/Badge';
import {
  createDeliveryZone,
  updateDeliveryZone,
  toggleDeliveryZone,
  deleteDeliveryZone,
  type DeliveryZone,
} from '@/lib/actions/settings';
import { Plus, Edit2, Trash2, MapPin, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  initialZones: DeliveryZone[];
}

export function DeliveryZoneManager({ initialZones }: Props) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await createDeliveryZone(formData);
    if (res.success) { toast.success('Zone added'); setShowAddForm(false); }
    else toast.error(res.error || 'Failed');
    setIsLoading(false);
  };

  const handleUpdate = async (id: string, e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateDeliveryZone(id, formData);
    if (res.success) { toast.success('Zone updated'); setEditingId(null); }
    else toast.error(res.error || 'Failed');
    setIsLoading(false);
  };

  const handleToggle = async (id: string, current: boolean) => {
    const res = await toggleDeliveryZone(id, !current);
    if (!res.success) toast.error('Failed to update zone');
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsLoading(true);
    const res = await deleteDeliveryZone(deleteTarget);
    if (res.success) { toast.success('Zone deleted'); setDeleteTarget(null); }
    else toast.error(res.error || 'Failed');
    setIsLoading(false);
  };

  return (
    <>
      <div className="rounded-xl border bg-white shadow-sm" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b p-4" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5" style={{ color: '#311B92' }} />
            <h2 className="font-bold text-lg" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>Delivery Zones & Fees</h2>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(v => !v)}>
            <Plus className="mr-1 h-4 w-4" /> Add Zone
          </Button>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <form onSubmit={handleAdd} className="border-b p-4" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)' }}>
            <div className="flex items-end gap-3">
              <Input name="name" label="Zone Name" placeholder="e.g. City Center" required className="flex-1" />
              <Input name="fee" type="number" step="0.01" min="0" label="Fee (L.E.)" placeholder="5.00" required className="w-32" />
              <Button type="submit" isLoading={isLoading} className="mb-0.5">Save</Button>
              <Button type="button" variant="ghost" onClick={() => setShowAddForm(false)} className="mb-0.5">Cancel</Button>
            </div>
          </form>
        )}

        {/* Zone List */}
        <div className="divide-y" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
          {initialZones.length === 0 && !showAddForm && (
            <div className="p-8 text-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>
              No delivery zones yet. Add one to get started.
            </div>
          )}

          {initialZones.map(zone => (
            <div key={zone.id} className="flex items-center gap-4 px-4 py-3 hover:bg-[rgba(49,27,146,0.03)] transition-colors">
              {editingId === zone.id ? (
                <form onSubmit={(e) => handleUpdate(zone.id, e)} className="flex items-end gap-3 flex-1">
                  <Input name="name" defaultValue={zone.name} required className="flex-1" />
                  <Input name="fee" type="number" step="0.01" min="0" defaultValue={zone.fee} required className="w-32" />
                  <Button type="submit" size="sm" isLoading={isLoading}>Save</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                </form>
              ) : (
                <>
                  <div className="flex-1">
                    <span className="font-bold" style={{ color: '#1A237E' }}>{zone.name}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: '#311B92' }}>L.E. {zone.fee.toFixed(2)}</span>
                  <button onClick={() => handleToggle(zone.id, zone.is_active)} className="hover:opacity-75 transition-opacity">
                    {zone.is_active
                      ? <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" />Active</Badge>
                      : <Badge variant="error"><XCircle className="mr-1 h-3 w-3" />Disabled</Badge>
                    }
                  </button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(zone.id)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" style={{ color: '#E53935' }} onClick={() => setDeleteTarget(zone.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Delivery Zone"
        message="Are you sure? This cannot be undone."
        isDestructive
        isLoading={isLoading}
      />
    </>
  );
}

