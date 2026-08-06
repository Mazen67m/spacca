'use client';

import * as React from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { createDeliveryPerson, updateDeliveryPerson, deleteDeliveryPerson, setDeliveryPersonStatus } from '@/lib/actions/deliveries';
import { Plus, Edit2, Trash2, Bike, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  initialData: any[];
}

export function DeliveryPersonnelList({ initialData }: Props) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingPerson, setEditingPerson] = React.useState<any>(null);
  const [personToDelete, setPersonToDelete] = React.useState<any>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleDelete = async () => {
    if (!personToDelete) return;
    setIsDeleting(true);
    const res = await deleteDeliveryPerson(personToDelete.id);
    if (res.success) {
      toast.success('Rider deleted');
      setPersonToDelete(null);
    } else {
      toast.error(res.error || 'Failed to delete');
    }
    setIsDeleting(false);
  };

  const handleStatusChange = async (id: string, newStatus: 'available' | 'busy' | 'offline') => {
    const res = await setDeliveryPersonStatus(id, newStatus);
    if (!res.success) toast.error('Failed to change status');
    else toast.success(`Status updated to ${newStatus}`);
  };

  const onSubmit = async (formData: FormData) => {
    setIsLoading(true);
    try {
      const res = editingPerson 
        ? await updateDeliveryPerson(editingPerson.id, formData)
        : await createDeliveryPerson(formData);

      if (!res.success) throw new Error(res.error);
      toast.success(editingPerson ? 'Rider updated' : 'Rider created');
      setIsModalOpen(false);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const openAdd = () => {
    setEditingPerson(null);
    setIsModalOpen(true);
  };

  const openEdit = (person: any) => {
    setEditingPerson(person);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="flex flex-col rounded-xl border bg-white shadow-sm h-full" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
        <div className="flex items-center justify-between border-b p-4" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
          <h2 className="font-bold text-lg" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>Riders</h2>
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" /> Add Rider
          </Button>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wider border-b" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)', color: '#311B92' }}>
              <tr>
                <th className="px-6 py-4 font-bold">Name</th>
                <th className="px-6 py-4 font-bold">Contact</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y bg-white" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>
                    No riders found.
                  </td>
                </tr>
              ) : (
                initialData.map((person) => (
                  <tr key={person.id} className="hover:bg-[rgba(49,27,146,0.03)] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ background: '#311B92' }}>
                          <Bike className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-bold" style={{ color: '#1A237E' }}>{person.name}</div>
                          {!person.is_active && <span className="text-xs font-bold" style={{ color: '#E53935' }}>Inactive</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold" style={{ color: '#1A237E' }}>{person.phone || '-'}</div>
                      <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>{person.email || '-'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        className="rounded border bg-white px-2.5 py-1 text-sm font-bold outline-none focus:ring-2 focus:ring-[#311B92]"
                        style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#311B92' }}
                        value={person.current_status}
                        onChange={(e) => handleStatusChange(person.id, e.target.value as any)}
                        disabled={person.current_status === 'busy'}
                      >
                        <option value="available">Available</option>
                        <option value="busy" disabled>Busy (On Delivery)</option>
                        <option value="offline">Offline</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(person)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" style={{ color: '#E53935' }} onClick={() => setPersonToDelete(person)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPerson ? 'Edit Rider' : 'Add Rider'}
      >
        <form action={onSubmit} className="space-y-4">
          <Input name="name" label="Full Name" required defaultValue={editingPerson?.name} />
          <Input name="phone" label="Phone Number" defaultValue={editingPerson?.phone} />
          <Input name="email" label="Email" type="email" defaultValue={editingPerson?.email} />
          
          <label className="flex items-center gap-2 cursor-pointer pt-2">
            <input
              type="checkbox"
              name="is_active"
              value="true"
              defaultChecked={editingPerson ? editingPerson.is_active : true}
              className="h-4 w-4 rounded"
              style={{ accentColor: '#311B92' }}
            />
            <span className="text-sm font-bold" style={{ color: '#1A237E' }}>Active Employee</span>
          </label>

          <div className="flex justify-end gap-3 pt-6 border-t" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isLoading}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!personToDelete}
        onClose={() => setPersonToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Rider"
        message="Are you sure you want to delete this rider? This action cannot be undone."
        isDestructive
        isLoading={isDeleting}
      />
    </>
  );
}

