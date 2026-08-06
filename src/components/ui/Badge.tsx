import * as React from 'react';
import { cn } from './Button';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'purple' | 'yellow';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'default', style, ...props }: BadgeProps) {
  const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
    default:  { background: 'rgba(49,27,146,0.08)',    color: '#311B92', border: '1px solid rgba(49,27,146,0.2)' },
    success:  { background: 'rgba(22,163,74,0.12)',    color: '#16A34A', border: '1px solid rgba(22,163,74,0.3)' },
    warning:  { background: '#FFD54F',                  color: '#311B92', border: '1px solid #FFC107' },
    error:    { background: 'rgba(229,57,53,0.12)',    color: '#E53935', border: '1px solid rgba(229,57,53,0.3)' },
    info:     { background: 'rgba(49,27,146,0.12)',    color: '#311B92', border: '1px solid rgba(49,27,146,0.3)' },
    purple:   { background: '#311B92',                  color: '#FFFFFF', border: 'none' },
    yellow:   { background: '#FFD54F',                  color: '#311B92', border: '1px solid #FFC107' },
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors',
        className
      )}
      style={{ fontFamily: 'Inter, sans-serif', ...variantStyles[variant], ...style }}
      {...props}
    />
  );
}

