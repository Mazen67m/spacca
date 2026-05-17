'use client';

import * as React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createMenuItem, updateMenuItem } from '@/lib/actions/admin';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';

interface ProductFormProps {
  initialData?: any;
  categories: any[];
  onSuccess: () => void;
}

export function ProductForm({ initialData, categories, onSuccess }: ProductFormProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  
  // Basic image URL list management
  const [imageUrls, setImageUrls] = React.useState<string[]>(
    initialData?.images?.sort((a: any, b: any) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0))
      .map((img: any) => img.image_url) || []
  );
  const [newImageUrl, setNewImageUrl] = React.useState('');

  const addImage = () => {
    if (!newImageUrl.trim()) return;
    setImageUrls([...imageUrls, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const removeImage = (index: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };

  const setPrimary = (index: number) => {
    const updated = [...imageUrls];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);
    setImageUrls(updated);
  };

  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      formData.append('images', JSON.stringify(imageUrls));

      const res = initialData 
        ? await updateMenuItem(initialData.id, formData)
        : await createMenuItem(formData);

      if (!res.success) throw new Error(res.error);
      toast.success(initialData ? 'Product updated' : 'Product created');
      onSuccess();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form action={onSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Input
          name="name"
          label="Product Name"
          required
          defaultValue={initialData?.name}
        />
        
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Category</label>
          <select
            name="category_id"
            required
            className="flex h-10 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
            defaultValue={initialData?.category_id || ''}
          >
            <option value="" disabled>Select category...</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          name="base_price"
          type="number"
          step="0.01"
          min="0"
          label="Base Price ($)"
          required
          defaultValue={initialData?.base_price}
        />
        
        <Input
          name="discount_percentage"
          type="number"
          min="0"
          max="100"
          label="Discount (%)"
          defaultValue={initialData?.discount_percentage || 0}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-stone-700">Description</label>
        <textarea
          name="description"
          rows={3}
          className="flex w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          defaultValue={initialData?.description}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Ingredients</label>
          <textarea
            name="ingredients"
            rows={2}
            className="flex w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
            defaultValue={initialData?.ingredients}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Allergens</label>
          <textarea
            name="allergens"
            rows={2}
            className="flex w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
            defaultValue={initialData?.allergens}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          name="calories"
          type="number"
          min="0"
          label="Calories (kcal)"
          defaultValue={initialData?.calories}
        />
        <Input
          name="preparation_time"
          type="number"
          min="0"
          label="Prep Time (mins)"
          defaultValue={initialData?.preparation_time}
        />
      </div>

      <div className="space-y-3 pt-2">
        <label className="block text-sm font-medium text-stone-700 border-t border-stone-200 pt-4">Product Images (URLs)</label>
        
        <div className="flex gap-2">
          <Input 
            value={newImageUrl} 
            onChange={e => setNewImageUrl(e.target.value)} 
            placeholder="https://example.com/image.jpg" 
          />
          <Button type="button" variant="secondary" onClick={addImage}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>

        {imageUrls.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mt-3">
            {imageUrls.map((url, idx) => (
              <div key={idx} className={`relative group rounded-md border p-1 ${idx === 0 ? 'border-brand-primary border-2 bg-brand-50' : 'border-stone-200'}`}>
                <div className="aspect-square bg-stone-100 rounded overflow-hidden">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </div>
                {idx === 0 && <span className="absolute top-2 left-2 bg-brand-primary text-white text-[10px] px-1.5 py-0.5 rounded font-bold">PRIMARY</span>}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded">
                  {idx !== 0 && (
                    <button type="button" onClick={() => setPrimary(idx)} className="text-white text-xs hover:underline">Make Primary</button>
                  )}
                  <button type="button" onClick={() => removeImage(idx)} className="text-red-400 hover:text-red-300">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-6 border-t border-stone-200 pt-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="is_available"
            value="true"
            defaultChecked={initialData ? initialData.is_available : true}
            className="h-4 w-4 rounded border-stone-300 text-brand-primary focus:ring-brand-primary"
          />
          <span className="text-sm font-medium text-stone-900">Available to Order</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="is_featured"
            value="true"
            defaultChecked={initialData?.is_featured}
            className="h-4 w-4 rounded border-stone-300 text-brand-primary focus:ring-brand-primary"
          />
          <span className="text-sm font-medium text-stone-900">Featured Item</span>
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-6">
        <Button type="button" variant="secondary" onClick={onSuccess}>Cancel</Button>
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Save Changes' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
}
