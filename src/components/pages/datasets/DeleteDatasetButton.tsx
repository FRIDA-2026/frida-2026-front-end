'use client';

import { deleteDatasetAction } from '@/actions/datasets/handleDeleteDataset';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';
import type { DeleteState } from '@/models/states/DeleteState';
import Image from 'next/image';
import { useState } from 'react';

interface DeleteDatasetButtonProps {
  datasetId: number;
  datasetTitle: string;
  variant?: 'icon' | 'text';
  onSuccess?: () => void;
  className?: string;
  size?: number;
}

const initialState: DeleteState = { type: 'idle' };

export function DeleteDatasetButton({
  datasetId,
  datasetTitle,
  variant = 'icon',
  onSuccess,
  className = '',
  size = 18,
}: DeleteDatasetButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const toast = useToast();

  const handleDeleteClick = () => setIsModalOpen(true);

  const handleConfirm = async () => {
    setIsPending(true);

    const result = await deleteDatasetAction(datasetId, initialState);

    if (result.type === 'success') {
      toast.success(result.message || 'Dataset deleted successfully.');
      setIsModalOpen(false);
      if (onSuccess) onSuccess();
    } else {
      toast.error(result.error || 'Failed to delete dataset.');
      setIsModalOpen(false);
    }

    setIsPending(false);
  };

  return (
    <>
      {variant === 'icon' ? (
        <Button
          size="icon"
          type="button"
          onClick={handleDeleteClick}
          className={cn(
            'h-8 bg-[#005FC9]/20 hover:bg-[#005FC9]/40 hover:cursor-pointer transition-colors',
            className,
          )}
        >
          <Image
            src="/misc/trash-svgrepo-com.svg"
            alt="Delete"
            width={size}
            height={size}
            className="opacity-75"
          />
        </Button>
      ) : (
        <div className="w-full flex flex-col -mt-2">
          <button
            type="button"
            onClick={handleDeleteClick}
            className={cn(
              'flex w-full items-center justify-center rounded-lg ring-2 ring-red-500 bg-transparent px-4 py-3 font-bold text-red-500 transition-colors duration-300 ease-in-out hover:bg-red-100 shadow-md hover:cursor-pointer',
              className,
            )}
          >
            Delete Dataset
          </button>
          <p className="text-center text-xs text-muted-foreground mt-2">
            This action is permanent and cannot be undone.
          </p>
        </div>
      )}

      <ConfirmationModal
        isOpen={isModalOpen}
        title="Delete Dataset"
        message={`Are you sure you want to permanently delete "${datasetTitle}"? All associated files will be removed.`}
        confirmLabel={isPending ? 'Deleting...' : 'Delete'}
        cancelLabel="Cancel"
        isLoading={isPending}
        onConfirm={handleConfirm}
        onCancel={() => setIsModalOpen(false)}
      />
    </>
  );
}
