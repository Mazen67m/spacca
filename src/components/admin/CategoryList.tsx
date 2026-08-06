'use client';

import * as React from 'react';
import { CategoryModal } from './CategoryModal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toggleCategoryActive, deleteCategory } from '@/lib/actions/admin';
import { Plus, Edit2, Trash2, CheckCircle2, XCircle, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';

interface CategoryListProps {
  initialCategories: any[];
}

export function CategoryList({ initialCategories }: CategoryListProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<any>(null);
  
  const [catToDelete, setCatToDelete] = React.useState<any>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleToggleActive = async (id: string, currentVal: boolean) => {
    const res = await toggleCategoryActive(id, !currentVal);
    if (!res.success) toast.error('Failed to update status');
    else toast.success(currentVal ? 'Category hidden' : 'Category active');
  };

  const handleDelete = async () => {
    if (!catToDelete) return;
    setIsDeleting(true);
    const res = await deleteCategory(catToDelete.id);
    if (res.success) {
      toast.success('Category deactivated (soft deleted)');
      setCatToDelete(null);
    } else {
      toast.error('Failed to delete category');
    }
    setIsDeleting(false);
  };

  const openAdd = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEdit = (cat: any) => {
    setEditingCategory(cat);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="flex flex-col rounded-xl border bg-white shadow-sm max-w-4xl" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
        <div className="flex items-center justify-between border-b p-4" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
          <h2 className="font-bold text-lg" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>Menu Categories</h2>
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" /> Add Category
          </Button>
        </div>

        <div className="divide-y" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
          {initialCategories.length === 0 ? (
            <div className="p-8 text-center text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>No categories found.</div>
          ) : (
            initialCategories.map((cat) => (
              <div key={cat.id} className="flex items-center p-4 hover:bg-[rgba(49,27,146,0.03)] transition-colors">
                <div className="mr-4 cursor-grab active:cursor-grabbing" style={{ color: '#311B92' }}>
                  <GripVertical className="h-5 w-5" />
                </div>
                
                {cat.image_url && (
                  <div className="mr-4 h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border bg-[#F9F9F9]" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
                    <img src={cat.image_url} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                
                <div className="flex-1">
                  <div className="font-bold text-base" style={{ color: '#311B92' }}>{cat.name}</div>
                  <div className="text-xs font-medium" style={{ color: 'rgba(26,35,126,0.6)' }}>/{cat.slug} • {cat.menu_items?.length || 0} items</div>
                </div>

                <div className="mx-6">
                  <button
                    onClick={() => handleToggleActive(cat.id, cat.is_active)}
                    className="flex items-center transition-opacity hover:opacity-80"
                  >
                    {cat.is_active ? (
                      <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Active</Badge>
                    ) : (
                      <Badge variant="error"><XCircle className="mr-1 h-3 w-3" /> Hidden</Badge>
                    )}
                  </button>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(cat)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" style={{ color: '#E53935' }} onClick={() => setCatToDelete(cat)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingCategory}
      />

      <ConfirmDialog
        isOpen={!!catToDelete}
        onClose={() => setCatToDelete(null)}
        onConfirm={handleDelete}
        title="Deactivate Category"
        message={`Are you sure you want to deactivate "${catToDelete?.name}"?`}
        isDestructive
        isLoading={isDeleting}
      />
    </>
  );
}
