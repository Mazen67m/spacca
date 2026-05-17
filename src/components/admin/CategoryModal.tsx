'use client';

import * as React from 'react';
import { Modal } from '@/components/ui/Modal';
import { CategoryForm } from './CategoryForm';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
}

export function CategoryModal({ isOpen, onClose, initialData }: CategoryModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Category' : 'Add New Category'}
      className="max-w-md"
    >
      <CategoryForm
        initialData={initialData}
        onSuccess={onClose}
      />
    </Modal>
  );
}
