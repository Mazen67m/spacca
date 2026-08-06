import * as React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { Loader2 } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'brand-secondary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  rounded?: boolean;
  isLoading?: boolean;
}

const variantStyles: Record<string, React.CSSProperties> = {
  primary: {
    background: '#E53935',
    color: '#FFFFFF',
    boxShadow: '0 0 14px rgba(229,57,53,0.4)',
    border: 'none',
  },
  'brand-secondary': {
    background: '#E53935',
    color: '#FFFFFF',
    boxShadow: '0 0 14px rgba(229,57,53,0.4)',
    border: 'none',
  },
  secondary: {
    background: '#FFD54F',
    color: '#311B92',
    border: '2px solid #311B92',
    boxShadow: '0 0 12px rgba(255,213,79,0.45)',
  },
  danger: {
    background: 'rgba(229,57,53,0.08)',
    color: '#E53935',
    border: '1.5px solid rgba(229,57,53,0.4)',
    boxShadow: 'none',
  },
  ghost: {
    background: 'transparent',
    color: '#1A237E',
    border: 'none',
    boxShadow: 'none',
  },
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', rounded = false, isLoading, children, disabled, style, onMouseEnter, onMouseLeave, ...props },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#311B92] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F9F9] disabled:pointer-events-none disabled:opacity-50';

    const sizes = {
      sm: 'h-8 px-3 text-xs',
      md: 'h-10 px-4 py-2 text-sm',
      lg: 'h-12 px-8 text-base',
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      const btn = e.currentTarget;
      if (variant === 'primary' || variant === 'brand-secondary') {
        btn.style.background = '#C62828';
        btn.style.boxShadow = '0 0 24px rgba(229,57,53,0.6)';
        btn.style.transform = 'translateY(-1px)';
      } else if (variant === 'secondary') {
        btn.style.background = '#FFC107';
        btn.style.boxShadow = '0 0 20px rgba(255,213,79,0.65)';
        btn.style.transform = 'translateY(-1px)';
      } else if (variant === 'danger') {
        btn.style.background = 'rgba(229,57,53,0.15)';
      } else if (variant === 'ghost') {
        btn.style.background = 'rgba(49,27,146,0.08)';
        btn.style.color = '#311B92';
      }
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      const btn = e.currentTarget;
      const vs = variantStyles[variant];
      btn.style.boxShadow = (vs.boxShadow as string) ?? 'none';
      btn.style.transform = 'translateY(0)';
      btn.style.color = vs.color as string;
      btn.style.background = vs.background as string;
      onMouseLeave?.(e);
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          rounded ? 'rounded-full' : 'rounded-lg',
          sizes[size],
          className
        )}
        style={{ ...variantStyles[variant], ...style }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <span>Loading...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);
Button.displayName = 'Button';
