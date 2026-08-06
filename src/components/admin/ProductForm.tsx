'use client';

import * as React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createMenuItem, updateMenuItem } from '@/lib/actions/admin';
import toast from 'react-hot-toast';
import { Plus, X, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import type { MenuItemOptions, VariationGroup, AddonOption } from '@/types';

interface ProductFormProps {
  initialData?: any;
  categories: any[];
  onSuccess: () => void;
}

export function ProductForm({ initialData, categories, onSuccess }: ProductFormProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  // ---- Images ----
  const [imageUrls, setImageUrls] = React.useState<string[]>(
    initialData?.images?.sort((a: any, b: any) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0))
      .map((img: any) => img.image_url) || []
  );
  const [newImageUrl, setNewImageUrl] = React.useState('');

  // ---- Customisation Options ----
  const [variations, setVariations] = React.useState<VariationGroup[]>(
    initialData?.options?.variations ?? []
  );
  const [addons, setAddons] = React.useState<AddonOption[]>(
    initialData?.options?.addons ?? []
  );
  const [optionsOpen, setOptionsOpen] = React.useState(
    !!(initialData?.options?.variations?.length || initialData?.options?.addons?.length)
  );

  // ---- Image helpers ----
  const addImage = () => {
    if (!newImageUrl.trim()) return;
    setImageUrls([...imageUrls, newImageUrl.trim()]);
    setNewImageUrl('');
  };
  const removeImage = (index: number) => setImageUrls(imageUrls.filter((_, i) => i !== index));
  const setPrimary = (index: number) => {
    const updated = [...imageUrls];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);
    setImageUrls(updated);
  };

  // ---- Variation group helpers ----
  const addVariationGroup = () =>
    setVariations([...variations, { name: '', options: [{ label: '', price_delta: 0 }] }]);

  const removeVariationGroup = (gi: number) =>
    setVariations(variations.filter((_, i) => i !== gi));

  const updateGroupName = (gi: number, name: string) =>
    setVariations(variations.map((g, i) => (i === gi ? { ...g, name } : g)));

  const addVariationOption = (gi: number) =>
    setVariations(
      variations.map((g, i) =>
        i === gi ? { ...g, options: [...g.options, { label: '', price_delta: 0 }] } : g
      )
    );

  const removeVariationOption = (gi: number, oi: number) =>
    setVariations(
      variations.map((g, i) =>
        i === gi ? { ...g, options: g.options.filter((_, j) => j !== oi) } : g
      )
    );

  const updateVariationOption = (gi: number, oi: number, field: 'label' | 'price_delta', value: string) =>
    setVariations(
      variations.map((g, i) =>
        i === gi
          ? {
              ...g,
              options: g.options.map((o, j) =>
                j === oi ? { ...o, [field]: field === 'price_delta' ? parseFloat(value) || 0 : value } : o
              ),
            }
          : g
      )
    );

  // ---- Add-on helpers ----
  const addAddon = () => setAddons([...addons, { name: '', price: 0 }]);
  const removeAddon = (i: number) => setAddons(addons.filter((_, j) => j !== i));
  const updateAddon = (i: number, field: 'name' | 'price', value: string) =>
    setAddons(
      addons.map((a, j) =>
        j === i ? { ...a, [field]: field === 'price' ? parseFloat(value) || 0 : value } : a
      )
    );

  // ---- Submit ----
  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      formData.append('images', JSON.stringify(imageUrls));

      // Build and attach options JSONB
      const optionsPayload: MenuItemOptions = {};
      const cleanVariations = variations.filter(
        (g) => g.name.trim() && g.options.some((o) => o.label.trim())
      );
      if (cleanVariations.length > 0) optionsPayload.variations = cleanVariations;

      const cleanAddons = addons.filter((a) => a.name.trim());
      if (cleanAddons.length > 0) optionsPayload.addons = cleanAddons;

      if (Object.keys(optionsPayload).length > 0) {
        formData.append('options', JSON.stringify(optionsPayload));
      }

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
          <label className="mb-1.5 block text-sm font-bold" style={{ color: '#1A237E' }}>Category</label>
          <select
            name="category_id"
            required
            className="flex h-10 w-full rounded-lg border bg-white px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#311B92] transition-all"
            style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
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
          label="Base Price (L.E.)"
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
        <label className="mb-1.5 block text-sm font-bold" style={{ color: '#1A237E' }}>Description</label>
        <textarea
          name="description"
          rows={3}
          className="flex w-full rounded-lg border bg-white px-3.5 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#311B92] transition-all"
          style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
          defaultValue={initialData?.description}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-bold" style={{ color: '#1A237E' }}>Ingredients</label>
          <textarea
            name="ingredients"
            rows={2}
            className="flex w-full rounded-lg border bg-white px-3.5 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#311B92] transition-all"
            style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
            defaultValue={initialData?.ingredients}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold" style={{ color: '#1A237E' }}>Allergens</label>
          <textarea
            name="allergens"
            rows={2}
            className="flex w-full rounded-lg border bg-white px-3.5 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#311B92] transition-all"
            style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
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

      {/* ── Images ─────────────────────────────────────── */}
      <div className="space-y-3 pt-2">
        <label className="block text-sm font-bold border-t pt-4" style={{ color: '#1A237E', borderColor: 'rgba(49,27,146,0.12)' }}>Product Images (URLs)</label>
        <div className="flex gap-2">
          <Input
            value={newImageUrl}
            onChange={e => setNewImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
          <Button type="button" variant="ghost" onClick={addImage}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>

        {imageUrls.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mt-3">
            {imageUrls.map((url, idx) => (
              <div key={idx} className="relative group rounded-lg border p-1" style={{ borderColor: idx === 0 ? '#311B92' : 'rgba(49,27,146,0.2)', background: idx === 0 ? 'rgba(49,27,146,0.05)' : '#FFFFFF' }}>
                <div className="aspect-square bg-[#F9F9F9] rounded overflow-hidden">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </div>
                {idx === 0 && <span className="absolute top-2 left-2 text-white text-[10px] px-1.5 py-0.5 rounded font-bold" style={{ background: '#311B92' }}>PRIMARY</span>}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded">
                  {idx !== 0 && (
                    <button type="button" onClick={() => setPrimary(idx)} className="text-white text-xs hover:underline font-bold">Make Primary</button>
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

      {/* ── Variations & Add-Ons ───────────────────────── */}
      <div className="border rounded-xl overflow-hidden" style={{ borderColor: 'rgba(49,27,146,0.15)' }}>
        <button
          type="button"
          onClick={() => setOptionsOpen(!optionsOpen)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-bold transition-colors"
          style={{ background: '#F9F9F9', color: '#311B92' }}
        >
          <span className="flex items-center gap-2">
            <GripVertical className="h-4 w-4" style={{ color: '#311B92' }} />
            Variations & Add-Ons
            {(variations.length > 0 || addons.length > 0) && (
              <span className="rounded-full text-white text-xs px-2 py-0.5 font-bold" style={{ background: '#311B92' }}>
                {variations.length + addons.length} configured
              </span>
            )}
          </span>
          {optionsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {optionsOpen && (
          <div className="p-4 space-y-6 bg-white">
            {/* Variation Groups */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold" style={{ color: '#311B92' }}>Variation Groups <span className="font-normal text-xs" style={{ color: 'rgba(26,35,126,0.6)' }}>(radio — only one selectable per group)</span></h4>
                <Button type="button" variant="ghost" size="sm" onClick={addVariationGroup}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Group
                </Button>
              </div>

              {variations.length === 0 && (
                <p className="text-xs font-semibold italic" style={{ color: 'rgba(26,35,126,0.5)' }}>No variation groups. Click "Add Group" to create one (e.g. "Size").</p>
              )}

              <div className="space-y-4">
                {variations.map((group, gi) => (
                  <div key={gi} className="rounded-lg border p-3" style={{ background: '#F9F9F9', borderColor: 'rgba(49,27,146,0.12)' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <Input
                        placeholder="Group name (e.g. Size)"
                        value={group.name}
                        onChange={e => updateGroupName(gi, e.target.value)}
                        className="flex-1 text-sm"
                      />
                      <button type="button" onClick={() => removeVariationGroup(gi)} className="text-red-400 hover:text-red-600 p-1">
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {group.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <Input
                            placeholder="Option label (e.g. Large)"
                            value={opt.label}
                            onChange={e => updateVariationOption(gi, oi, 'label', e.target.value)}
                            className="flex-1 text-sm"
                          />
                          <div className="relative w-32 flex-shrink-0">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>L.E.</span>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={opt.price_delta}
                              onChange={e => updateVariationOption(gi, oi, 'price_delta', e.target.value)}
                              className="w-full pl-9 pr-2 h-10 rounded-lg border bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#311B92]"
                              style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
                            />
                          </div>
                          <span className="text-xs font-medium w-16 flex-shrink-0" style={{ color: 'rgba(26,35,126,0.6)' }}>price delta</span>
                          <button type="button" onClick={() => removeVariationOption(gi, oi)} className="text-stone-400 hover:text-red-500 p-1">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => addVariationOption(gi)}
                      className="mt-2 flex items-center gap-1 text-xs font-bold hover:underline"
                      style={{ color: '#311B92' }}
                    >
                      <Plus className="h-3 w-3" /> Add option
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add-Ons */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold" style={{ color: '#311B92' }}>Add-Ons <span className="font-normal text-xs" style={{ color: 'rgba(26,35,126,0.6)' }}>(multi-select checkboxes)</span></h4>
                <Button type="button" variant="ghost" size="sm" onClick={addAddon}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Add-On
                </Button>
              </div>

              {addons.length === 0 && (
                <p className="text-xs font-semibold italic" style={{ color: 'rgba(26,35,126,0.5)' }}>No add-ons. Click "Add Add-On" to create one (e.g. "Extra Cheese").</p>
              )}

              <div className="space-y-2">
                {addons.map((addon, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      placeholder="Add-on name (e.g. Extra Cheese)"
                      value={addon.name}
                      onChange={e => updateAddon(i, 'name', e.target.value)}
                      className="flex-1 text-sm"
                    />
                    <div className="relative w-32 flex-shrink-0">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold" style={{ color: 'rgba(26,35,126,0.5)' }}>L.E.</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={addon.price}
                        onChange={e => updateAddon(i, 'price', e.target.value)}
                        className="w-full pl-9 pr-2 h-10 rounded-lg border bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#311B92]"
                        style={{ borderColor: 'rgba(49,27,146,0.2)', color: '#1A237E' }}
                      />
                    </div>
                    <span className="text-xs font-medium w-8 flex-shrink-0" style={{ color: 'rgba(26,35,126,0.6)' }}>price</span>
                    <button type="button" onClick={() => removeAddon(i)} className="text-stone-400 hover:text-red-500 p-1">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Flags ─────────────────────────────────────── */}
      <div className="flex items-center gap-6 border-t pt-6" style={{ borderColor: 'rgba(49,27,146,0.12)' }}>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="is_available"
            value="true"
            defaultChecked={initialData ? initialData.is_available : true}
            className="h-4 w-4 rounded"
            style={{ accentColor: '#311B92' }}
          />
          <span className="text-sm font-bold" style={{ color: '#1A237E' }}>Available to Order</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="is_featured"
            value="true"
            defaultChecked={initialData?.is_featured}
            className="h-4 w-4 rounded"
            style={{ accentColor: '#311B92' }}
          />
          <span className="text-sm font-bold" style={{ color: '#1A237E' }}>Featured Item</span>
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-6">
        <Button type="button" variant="ghost" onClick={onSuccess}>Cancel</Button>
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Save Changes' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
}

