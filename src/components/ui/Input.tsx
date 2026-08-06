import * as React from 'react';
import { cn } from './Button';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, id, style, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-bold"
            style={{ color: '#1A237E', fontFamily: 'Inter, sans-serif' }}
          >
            {label}
          </label>
        )}
        <input
          type={type}
          id={inputId}
          className={cn(
            'flex h-10 w-full rounded-lg border bg-white px-3.5 py-2 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#311B92] disabled:cursor-not-allowed disabled:opacity-50 transition-all',
            error ? 'border-[#E53935] focus:ring-[#E53935]' : 'border-[rgba(49,27,146,0.2)]',
            className
          )}
          style={{ color: '#1A237E', fontFamily: 'Inter, sans-serif', ...style }}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs font-semibold" style={{ color: '#E53935' }}>{error}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

