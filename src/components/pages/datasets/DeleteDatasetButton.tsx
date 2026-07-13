'use client';

import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

interface DeleteDatasetButtonProps {
  datasetTitle: string;
  onConfirm: (password: string) => void;
  isPending: boolean;
  variant?: 'icon' | 'text';
  className?: string;
  size?: number;
}

export function DeleteDatasetButton({
  datasetTitle,
  onConfirm,
  isPending,
  variant = 'icon',
  className = '',
  size = 18,
}: DeleteDatasetButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const prevPending = useRef(isPending);

  useEffect(() => {
    if (prevPending.current && !isPending) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsModalOpen(false);
      setPassword('');
    }
    prevPending.current = isPending;
  }, [isPending]);

  const handleDeleteClick = () => setIsModalOpen(true);

  const handleConfirm = () => {
    onConfirm(password);
  };

  return (
    <>
      {variant === 'icon' ? (
        <Button
          size="icon"
          type="button"
          onClick={handleDeleteClick}
          className={cn(
            'h-8 bg-brand/20 hover:bg-brand/40 hover:cursor-pointer transition-colors',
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
              'flex w-full items-center justify-center rounded-lg ring-2 ring-destructive bg-transparent px-4 py-3 font-bold text-destructive transition-colors duration-300 ease-in-out hover:bg-destructive-bg shadow-md hover:cursor-pointer',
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
        isConfirmDisabled={!password}
        onConfirm={handleConfirm}
        onCancel={() => {
          setIsModalOpen(false);
          setPassword('');
        }}
      >
        <div className="mt-4">
          <label
            htmlFor="delete-password"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Confirm your password
          </label>
          <input
            id="delete-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Enter your password"
            disabled={isPending}
          />
        </div>
      </ConfirmationModal>
    </>
  );
}
