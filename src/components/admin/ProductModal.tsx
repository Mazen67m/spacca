'use client';

import * as React from 'react';
import { Modal } from '@/components/ui/Modal';
import { ProductForm } from './ProductForm';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  categories: any[];
}

export function ProductModal({ isOpen, onClose, initialData, categories }: ProductModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Product' : 'Add New Product'}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <ProductForm
        initialData={initialData}
        categories={categories}
        onSuccess={onClose}
      />
    </Modal>
  );
}
