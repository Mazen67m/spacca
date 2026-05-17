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
      <div className="flex flex-col rounded-xl border border-stone-200 bg-white shadow-sm h-full">
        <div className="flex items-center justify-between border-b border-stone-200 p-4">
          <h2 className="font-semibold text-stone-900">Riders</h2>
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" /> Add Rider
          </Button>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-stone-400">
                    No riders found.
                  </td>
                </tr>
              ) : (
                initialData.map((person) => (
                  <tr key={person.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-secondary text-white">
                          <Bike className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-medium text-stone-900">{person.name}</div>
                          {!person.is_active && <span className="text-xs text-red-500">Inactive</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{person.phone || '-'}</div>
                      <div className="text-xs text-stone-400">{person.email || '-'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        className="rounded border border-stone-300 bg-white px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-brand-primary"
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
                        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => setPersonToDelete(person)}>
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
              className="h-4 w-4 rounded border-stone-300 text-brand-primary focus:ring-brand-primary"
            />
            <span className="text-sm font-medium text-stone-900">Active Employee</span>
          </label>

          <div className="flex justify-end gap-3 pt-6 border-t border-stone-200">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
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
