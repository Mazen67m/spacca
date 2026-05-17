'use client';

import * as React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createCategory, updateCategory } from '@/lib/actions/admin';
import toast from 'react-hot-toast';

interface CategoryFormProps {
  initialData?: any;
  onSuccess: () => void;
}

export function CategoryForm({ initialData, onSuccess }: CategoryFormProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const res = initialData 
        ? await updateCategory(initialData.id, formData)
        : await createCategory(formData);

      if (!res.success) throw new Error(res.error);
      toast.success(initialData ? 'Category updated' : 'Category created');
      onSuccess();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form action={onSubmit} className="space-y-6">
      <Input
        name="name"
        label="Category Name"
        required
        defaultValue={initialData?.name}
      />

      {initialData && (
        <Input
          name="slug"
          label="URL Slug"
          required
          defaultValue={initialData?.slug}
        />
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-stone-700">Description</label>
        <textarea
          name="description"
          rows={3}
          className="flex w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          defaultValue={initialData?.description}
        />
      </div>

      <Input
        name="image_url"
        label="Image URL (Optional)"
        placeholder="https://example.com/image.jpg"
        defaultValue={initialData?.image_url}
      />

      <label className="flex items-center gap-2 cursor-pointer pt-2">
        <input
          type="checkbox"
          name="is_active"
          value="true"
          defaultChecked={initialData ? initialData.is_active : true}
          className="h-4 w-4 rounded border-stone-300 text-brand-primary focus:ring-brand-primary"
        />
        <span className="text-sm font-medium text-stone-900">Visible on Storefront</span>
      </label>

      <div className="flex justify-end gap-3 pt-6 border-t border-stone-200">
        <Button type="button" variant="secondary" onClick={onSuccess}>Cancel</Button>
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Save Changes' : 'Create Category'}
        </Button>
      </div>
    </form>
  );
}
