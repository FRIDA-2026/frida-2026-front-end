"use client";

import { useEffect, useState } from "react";

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => setShouldAnimate(true));
      return () => cancelAnimationFrame(id);
    }

    setShouldAnimate(false);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div
        className={`flex flex-col gap-3 px-6 bg-white border border-slate-400 rounded-sm w-[90vw] sm:w-[70vw] md:w-1/2 lg:w-1/3 duration-300 ${
          shouldAnimate ? "animate-fade-up" : "opacity-0"
        }`}
      >
        {/* Header */}
        <div className="border-b py-5">
          <h1 className="font-semibold text-lg">{title}</h1>
        </div>

        {/* Body */}
        <div className="py-5">
          <p>{message}</p>
        </div>

        {/* Footer */}
        <div className="flex border-t py-5">
          <div className="flex ml-auto gap-5">
            <button
              type="button"
              onClick={onCancel}
              className="py-3 px-4 border border-slate-400 rounded-sm cursor-pointer"
            >
              {cancelLabel}
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="py-3 px-4 rounded-sm bg-[#005FC9] text-white cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}