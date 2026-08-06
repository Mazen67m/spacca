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

// Shared input styling
const inputStyle = {
  width: '100%',
  background: '#FFFFFF',
  border: '1.5px solid rgba(49,27,146,0.2)',
  borderRadius: 10,
  padding: '10px 16px',
  color: '#1A237E',
  fontFamily: 'Inter, sans-serif',
  fontSize: 14,
  outline: 'none',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
};

const inputErrorStyle = {
  ...inputStyle,
  border: '1.5px solid rgba(229,57,53,0.6)',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 700,
  color: '#1A237E',
  marginBottom: 6,
  fontFamily: 'Inter, sans-serif',
};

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
    if (!formData.customerName.trim()) errors.customerName = 'Name is required';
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
    if (!validateForm()) return;
    await onSubmit({
      customerName: formData.customerName.trim(),
      customerPhone: formData.customerPhone.trim(),
      address: formData.address.trim(),
      notes: formData.notes.trim() || undefined,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = '#311B92';
    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(49,27,146,0.12)';
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const hasError = !!validationErrors[e.currentTarget.name];
    e.currentTarget.style.borderColor = hasError
      ? 'rgba(229,57,53,0.6)'
      : 'rgba(49,27,146,0.2)';
    e.currentTarget.style.boxShadow = 'none';
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Server error */}
      {error && (
        <div
          className="rounded-lg px-4 py-3 text-sm font-medium"
          style={{
            background: 'rgba(229,57,53,0.08)',
            border: '1px solid rgba(229,57,53,0.3)',
            color: '#E53935',
          }}
        >
          {error}
        </div>
      )}

      {/* Full Name */}
      <div>
        <label htmlFor="customerName" style={labelStyle}>Full Name</label>
        <input
          type="text"
          id="customerName"
          name="customerName"
          value={formData.customerName}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={validationErrors.customerName ? inputErrorStyle : inputStyle}
          placeholder="John Doe / محمد احمد"
        />
        {validationErrors.customerName && (
          <p className="mt-1 text-xs font-semibold" style={{ color: '#E53935' }}>
            {validationErrors.customerName}
          </p>
        )}
      </div>

      {/* Phone Number */}
      <div>
        <label htmlFor="customerPhone" style={labelStyle}>Phone Number</label>
        <input
          type="tel"
          id="customerPhone"
          name="customerPhone"
          value={formData.customerPhone}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={validationErrors.customerPhone ? inputErrorStyle : inputStyle}
          placeholder="01xxxxxxxxx"
        />
        {validationErrors.customerPhone && (
          <p className="mt-1 text-xs font-semibold" style={{ color: '#E53935' }}>
            {validationErrors.customerPhone}
          </p>
        )}
      </div>

      {/* Delivery Address */}
      <div>
        <label htmlFor="address" style={labelStyle}>Delivery Address / عنوان التوصيل</label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          rows={3}
          style={{
            ...(validationErrors.address ? inputErrorStyle : inputStyle),
            resize: 'none',
          }}
          placeholder="Street, area, city..."
        />
        {validationErrors.address && (
          <p className="mt-1 text-xs font-semibold" style={{ color: '#E53935' }}>
            {validationErrors.address}
          </p>
        )}
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" style={labelStyle}>
          Special Instructions{' '}
          <span style={{ color: 'rgba(26,35,126,0.5)', fontWeight: 400 }}>(Optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          rows={2}
          style={{ ...inputStyle, resize: 'none' }}
          placeholder="Ring the bell, leave at door..."
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        id="checkout-submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-full text-base font-bold text-white transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{
          background: '#E53935',
          boxShadow: '0 0 16px rgba(229,57,53,0.4)',
          height: 52,
        }}
        onMouseEnter={(e) => {
          if (!isSubmitting) {
            (e.currentTarget as HTMLButtonElement).style.background = '#C62828';
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              '0 0 24px rgba(229,57,53,0.6)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#E53935';
          (e.currentTarget as HTMLButtonElement).style.boxShadow =
            '0 0 16px rgba(229,57,53,0.4)';
          (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
        }}
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Placing Order…
          </span>
        ) : (
          '🚀 Place Order'
        )}
      </button>
    </form>
  );
}

