'use client';

import * as React from 'react';
import { ProductModal } from './ProductModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toggleMenuItemAvailability, deleteMenuItem } from '@/lib/actions/admin';
import { Plus, Search, Edit2, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProductTableProps {
  items: any[];
  categories: any[];
}

export function ProductTable({ items, categories }: ProductTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<any>(null);
  
  const [itemToDelete, setItemToDelete] = React.useState<string | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleAvailable = async (id: string, currentVal: boolean) => {
    const res = await toggleMenuItemAvailability(id, !currentVal);
    if (!res.success) toast.error('Failed to update availability');
    else toast.success(currentVal ? 'Item hidden' : 'Item available');
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    const res = await deleteMenuItem(itemToDelete);
    if (res.success) {
      toast.success('Product deleted');
      setItemToDelete(null);
    } else {
      toast.error('Failed to delete product');
    }
    setIsDeleting(false);
  };

  const openAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="flex flex-col rounded-xl border border-stone-200 bg-white shadow-sm h-full">
        <div className="flex items-center justify-between border-b border-stone-200 p-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <Input
              placeholder="Search products..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-400">
                    No products found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const primaryImg = item.images?.find((img: any) => img.is_primary)?.image_url 
                                    || item.images?.[0]?.image_url;

                  return (
                    <tr key={item.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                            {primaryImg ? (
                              <img src={primaryImg} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full items-center justify-center text-stone-400 text-xs">No img</div>
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-stone-900">{item.name}</div>
                            {item.is_featured && (
                              <span className="text-xs font-semibold text-brand-primary">Featured</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{item.category?.name || 'Uncategorized'}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-stone-900">${item.base_price.toFixed(2)}</div>
                        {item.discount_percentage > 0 && (
                          <div className="text-xs text-brand-primary">-{item.discount_percentage}% off</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleAvailable(item.id, item.is_available)}
                          className="flex items-center gap-1.5 transition-opacity hover:opacity-80 focus:outline-none"
                        >
                          {item.is_available ? (
                            <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Available</Badge>
                          ) : (
                            <Badge variant="error"><XCircle className="mr-1 h-3 w-3" /> Hidden</Badge>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setItemToDelete(item.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingItem}
        categories={categories}
      />

      <ConfirmDialog
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        isDestructive
        isLoading={isDeleting}
      />
    </>
  );
}
