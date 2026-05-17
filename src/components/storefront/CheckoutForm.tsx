'use client';

import { useState } from 'react';

interface Props {
  onSubmit: (data: {
    customerName: string;
    customerPhone: string;
    address: string;
    notes?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
  error?: string | null;
}

export function CheckoutForm({ onSubmit, isSubmitting, error }: Props) {
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    address: '',
    notes: '',
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      errors.customerName = 'Name is required';
    }

    if (!formData.customerPhone.trim()) {
      errors.customerPhone = 'Phone number is required';
    } else if (!/^\d{10,}$/.test(formData.customerPhone.replace(/\D/g, ''))) {
      errors.customerPhone = 'Please enter a valid phone number';
    }

    if (!formData.address.trim()) {
      errors.address = 'Delivery address is required';
    } else if (formData.address.trim().length < 10) {
      errors.address = 'Please enter a complete address';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    await onSubmit({
      customerName: formData.customerName.trim(),
      customerPhone: formData.customerPhone.trim(),
      address: formData.address.trim(),
      notes: formData.notes.trim() || undefined,
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="customerName" className="block text-sm font-medium text-stone-700">
          Full Name
        </label>
        <input
          type="text"
          id="customerName"
          name="customerName"
          value={formData.customerName}
          onChange={handleChange}
          className={`mt-1 w-full rounded-lg border px-4 py-2 transition focus:outline-none focus:ring-2 ${
            validationErrors.customerName
              ? 'border-red-300 focus:ring-red-500'
              : 'border-stone-300 focus:ring-brand-secondary'
          }`}
          placeholder="John Doe"
        />
        {validationErrors.customerName && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.customerName}</p>
        )}
      </div>

      <div>
        <label htmlFor="customerPhone" className="block text-sm font-medium text-stone-700">
          Phone Number
        </label>
        <input
          type="tel"
          id="customerPhone"
          name="customerPhone"
          value={formData.customerPhone}
          onChange={handleChange}
          className={`mt-1 w-full rounded-lg border px-4 py-2 transition focus:outline-none focus:ring-2 ${
            validationErrors.customerPhone
              ? 'border-red-300 focus:ring-red-500'
              : 'border-stone-300 focus:ring-brand-secondary'
          }`}
          placeholder="+1 (555) 000-0000"
        />
        {validationErrors.customerPhone && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.customerPhone}</p>
        )}
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-medium text-stone-700">
          Delivery Address
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          className={`mt-1 w-full rounded-lg border px-4 py-2 transition focus:outline-none focus:ring-2 ${
            validationErrors.address
              ? 'border-red-300 focus:ring-red-500'
              : 'border-stone-300 focus:ring-brand-secondary'
          }`}
          placeholder="123 Main St, Apt 4B, City, State 12345"
        />
        {validationErrors.address && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.address}</p>
        )}
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-stone-700">
          Special Instructions (Optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={2}
          className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 transition focus:outline-none focus:ring-2 focus:ring-brand-secondary"
          placeholder="Ring doorbell twice, leave at side door, etc."
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-brand-secondary py-3 font-medium text-white transition hover:bg-brand-primary disabled:opacity-50"
      >
        {isSubmitting ? 'Placing Order...' : 'Place Order'}
      </button>
    </form>
  );
}
