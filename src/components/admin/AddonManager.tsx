'use client';

import { useState, useTransition } from 'react';
import { Plus, Trash2, Edit2, Check, X, Globe, Tag } from 'lucide-react';
import { createAddon, updateAddon, deleteAddon } from '@/lib/actions/addons';
import type { Addon } from '@/lib/actions/addons';
import type { Category } from '@/types';
import toast from 'react-hot-toast';

interface Props {
  initialAddons: Addon[];
  categories: Category[];
}

interface FormState {
  name: string;
  price: string;
  category_id: string; // '' = global
  is_active: boolean;
}

const EMPTY_FORM: FormState = { name: '', price: '0', category_id: '', is_active: true };

export function AddonManager({ initialAddons, categories }: Props) {
  const [addons, setAddons] = useState<Addon[]>(initialAddons);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormState>(EMPTY_FORM);
  const [newForm, setNewForm] = useState<FormState>(EMPTY_FORM);
  const [showNewForm, setShowNewForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  // ── Create ──
  const handleCreate = () => {
    if (!newForm.name.trim()) { toast.error('Name is required'); return; }
    startTransition(async () => {
      const res = await createAddon({
        name: newForm.name.trim(),
        price: parseFloat(newForm.price) || 0,
        category_id: newForm.category_id || null,
      });
      if (res.success) {
        toast.success('Add-on created');
        setShowNewForm(false);
        setNewForm(EMPTY_FORM);
        // Re-fetch by reloading (server will revalidate)
        window.location.reload();
      } else {
        toast.error(res.error || 'Failed to create');
      }
    });
  };

  // ── Update ──
  const handleUpdate = (id: string) => {
    if (!editForm.name.trim()) { toast.error('Name is required'); return; }
    startTransition(async () => {
      const res = await updateAddon(id, {
        name: editForm.name.trim(),
        price: parseFloat(editForm.price) || 0,
        category_id: editForm.category_id || null,
        is_active: editForm.is_active,
      });
      if (res.success) {
        toast.success('Add-on updated');
        setEditingId(null);
        window.location.reload();
      } else {
        toast.error(res.error || 'Failed to update');
      }
    });
  };

  // ── Delete ──
  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Delete add-on "${name}"? This will remove it from all carts.`)) return;
    startTransition(async () => {
      const res = await deleteAddon(id);
      if (res.success) {
        toast.success('Add-on deleted');
        setAddons((prev) => prev.filter((a) => a.id !== id));
      } else {
        toast.error(res.error || 'Failed to delete');
      }
    });
  };

  const startEdit = (addon: Addon) => {
    setEditingId(addon.id);
    setEditForm({
      name: addon.name,
      price: addon.price.toString(),
      category_id: addon.category_id || '',
      is_active: addon.is_active,
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}>
            Add-ons Manager
          </h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(26,35,126,0.6)' }}>
            Define extras that appear in the cart. Set category to limit to a specific section, or leave as Global.
          </p>
        </div>
        <button
          onClick={() => { setShowNewForm(true); setEditingId(null); }}
          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-all"
          style={{ background: '#311B92', boxShadow: '0 4px 12px rgba(49,27,146,0.25)' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#1A237E'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#311B92'; }}
        >
          <Plus className="h-4 w-4" />
          New Add-on
        </button>
      </div>

      {/* New Add-on Form */}
      {showNewForm && (
        <div
          className="rounded-xl p-5 space-y-4"
          style={{ background: '#FFFFFF', border: '2px solid #311B92', boxShadow: '0 4px 20px rgba(49,27,146,0.1)' }}
        >
          <h3 className="font-bold text-sm" style={{ color: '#311B92' }}>New Add-on</h3>
          <AddonForm
            form={newForm}
            onChange={setNewForm}
            categories={categories}
            categoryMap={categoryMap}
            onSave={handleCreate}
            onCancel={() => { setShowNewForm(false); setNewForm(EMPTY_FORM); }}
            isPending={isPending}
          />
        </div>
      )}

      {/* Addons Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: '1.5px solid rgba(49,27,146,0.15)', boxShadow: '0 4px 16px rgba(49,27,146,0.06)' }}
      >
        {/* Table Header */}
        <div
          className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-4 py-3 text-xs font-bold uppercase tracking-wide"
          style={{ background: '#F9F9F9', borderBottom: '1px solid rgba(49,27,146,0.12)', color: '#1A237E' }}
        >
          <span>Name</span>
          <span className="text-right">Price</span>
          <span>Applies To</span>
          <span>Status</span>
          <span>Actions</span>
        </div>

        {addons.length === 0 ? (
          <div className="py-16 text-center" style={{ color: 'rgba(26,35,126,0.4)' }}>
            <p className="font-semibold">No add-ons yet</p>
            <p className="text-xs mt-1">Click "New Add-on" to get started</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'rgba(49,27,146,0.08)' }}>
            {addons.map((addon) => (
              <div key={addon.id}>
                {editingId === addon.id ? (
                  <div className="px-4 py-4 space-y-3" style={{ background: 'rgba(49,27,146,0.02)' }}>
                    <AddonForm
                      form={editForm}
                      onChange={setEditForm}
                      categories={categories}
                      categoryMap={categoryMap}
                      onSave={() => handleUpdate(addon.id)}
                      onCancel={() => setEditingId(null)}
                      isPending={isPending}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 items-center px-4 py-3.5">
                    <span className="font-semibold text-sm" style={{ color: '#1A237E' }}>{addon.name}</span>
                    <span className="text-right text-sm font-bold tabular-nums" style={{ color: '#311B92' }}>
                      {addon.price === 0 ? (
                        <span style={{ color: '#16A34A' }}>Free</span>
                      ) : (
                        `L.E. ${addon.price.toFixed(2)}`
                      )}
                    </span>
                    <span>
                      {addon.category_id ? (
                        <span
                          className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{ background: 'rgba(49,27,146,0.08)', color: '#311B92' }}
                        >
                          <Tag className="h-3 w-3" />
                          {categoryMap.get(addon.category_id) || 'Unknown'}
                        </span>
                      ) : (
                        <span
                          className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{ background: 'rgba(22,163,74,0.1)', color: '#16A34A' }}
                        >
                          <Globe className="h-3 w-3" />
                          Global
                        </span>
                      )}
                    </span>
                    <span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                        style={{
                          background: addon.is_active ? 'rgba(22,163,74,0.1)' : 'rgba(229,57,53,0.1)',
                          color: addon.is_active ? '#16A34A' : '#E53935',
                        }}
                      >
                        {addon.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(addon)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition"
                        style={{ color: '#311B92' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.08)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                        title="Edit"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(addon.id, addon.name)}
                        disabled={isPending}
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition disabled:opacity-50"
                        style={{ color: '#E53935' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(229,57,53,0.08)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Reusable Form ────────────────────────────────────────────────────────────
function AddonForm({
  form,
  onChange,
  categories,
  categoryMap,
  onSave,
  onCancel,
  isPending,
}: {
  form: FormState;
  onChange: (f: FormState) => void;
  categories: Category[];
  categoryMap: Map<string, string>;
  onSave: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const inputStyle = {
    border: '1.5px solid rgba(49,27,146,0.2)',
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 14,
    fontWeight: 600,
    color: '#1A237E',
    background: '#FFFFFF',
    outline: 'none',
    width: '100%',
  };

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div className="flex-1 min-w-[160px]">
        <label className="text-xs font-bold mb-1 block" style={{ color: '#1A237E' }}>Name</label>
        <input
          style={inputStyle}
          value={form.name}
          onChange={(e) => onChange({ ...form, name: e.target.value })}
          placeholder="e.g. Extra Cheese"
          onKeyDown={(e) => e.key === 'Enter' && onSave()}
        />
      </div>
      <div className="w-28">
        <label className="text-xs font-bold mb-1 block" style={{ color: '#1A237E' }}>Price (L.E.)</label>
        <input
          style={inputStyle}
          type="number"
          min={0}
          step={0.5}
          value={form.price}
          onChange={(e) => onChange({ ...form, price: e.target.value })}
        />
      </div>
      <div className="flex-1 min-w-[160px]">
        <label className="text-xs font-bold mb-1 block" style={{ color: '#1A237E' }}>Applies To</label>
        <select
          style={inputStyle}
          value={form.category_id}
          onChange={(e) => onChange({ ...form, category_id: e.target.value })}
        >
          <option value="">🌐 Global (all categories)</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2 pb-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => onChange({ ...form, is_active: e.target.checked })}
            className="sr-only"
          />
          <div
            className="flex h-5 w-5 items-center justify-center rounded"
            style={{
              border: form.is_active ? '2px solid #311B92' : '2px solid rgba(49,27,146,0.3)',
              background: form.is_active ? '#311B92' : 'transparent',
            }}
          >
            {form.is_active && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
          </div>
          <span className="text-xs font-bold" style={{ color: '#1A237E' }}>Active</span>
        </label>
      </div>
      <div className="flex items-center gap-2 pb-1">
        <button
          onClick={onSave}
          disabled={isPending}
          className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-white transition disabled:opacity-60"
          style={{ background: '#311B92' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#1A237E'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#311B92'; }}
        >
          <Check className="h-4 w-4" />
          Save
        </button>
        <button
          onClick={onCancel}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition"
          style={{ color: '#E53935', border: '1.5px solid rgba(229,57,53,0.3)' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(229,57,53,0.06)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
