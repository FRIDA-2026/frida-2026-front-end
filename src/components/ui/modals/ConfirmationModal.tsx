'use client';

import { ReactNode, useEffect, useState } from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  isConfirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isLoading = false,
  isConfirmDisabled = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmationModalProps) {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => setShouldAnimate(true));
      return () => cancelAnimationFrame(id);
    } else {
      const timerId = setTimeout(() => setShouldAnimate(false), 0);
      return () => clearTimeout(timerId);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 flex items-center justify-center z-40"
    >
      <div
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${
          shouldAnimate ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        className={`relative z-10 flex flex-col gap-3 px-6 bg-popover border border-input rounded-sm w-[90vw] sm:w-[70vw] md:w-1/2 lg:w-1/3 duration-300 ${
          shouldAnimate ? 'animate-fade-up' : 'opacity-0'
        }`}
      >
        {/* Header */}
        <div className="border-b py-5">
          <h1 className="font-semibold text-lg">{title}</h1>
        </div>

        {/* Body */}
        <div className="py-5">
          <p>{message}</p>
          {children && <div className="mt-4">{children}</div>}
        </div>

        {/* Footer */}
        <div className="flex border-t py-5">
          <div className="flex ml-auto gap-5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className={`py-3 px-4 border border-input rounded-sm transition-opacity ${
                isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              {cancelLabel}
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading || isConfirmDisabled}
              className={`py-3 px-4 rounded-sm bg-brand text-white transition-opacity ${
                isLoading || isConfirmDisabled
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-pointer'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
