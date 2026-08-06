'use client';

import * as React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) { dialog.showModal(); } else { dialog.close(); }
  }, [isOpen]);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e: Event) => { e.preventDefault(); onClose(); };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className={className}
      style={{
        padding: 0,
        borderRadius: 16,
        outline: 'none',
        border: '1.5px solid rgba(49,27,146,0.18)',
        background: '#FFFFFF',
        boxShadow: '0 20px 50px rgba(49,27,146,0.15)',
        width: '100%',
        maxWidth: 520,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          borderBottom: '1px solid rgba(49,27,146,0.12)',
          background: '#F9F9F9',
        }}
      >
        <h2
          style={{
            fontFamily: 'Fredoka One, sans-serif',
            fontSize: 18,
            fontWeight: 400,
            color: '#311B92',
            margin: 0,
          }}
        >
          {title}
        </h2>
        <button
          onClick={onClose}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 32,
            height: 32,
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: '#1A237E',
            cursor: 'pointer',
            transition: 'background 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(49,27,146,0.08)';
            (e.currentTarget as HTMLButtonElement).style.color = '#311B92';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            (e.currentTarget as HTMLButtonElement).style.color = '#1A237E';
          }}
        >
          <X size={18} />
          <span className="sr-only">Close</span>
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: 24, color: '#1A237E', fontFamily: 'Inter, sans-serif' }}>
        {children}
      </div>
    </dialog>
  );
}

