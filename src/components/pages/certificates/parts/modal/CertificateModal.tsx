'use client';

import Button from '@/components/ui/buttons/button';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { Certificate } from '@/models/certificates/items/certificate/Certificate';
import { getCertificateFileUrl } from '@/services/certificates/certificateFile';

interface CertificateModalProps {
  certificate: Certificate | null;
  isOpen: boolean;
  primaryAction: () => void;
  onClose: () => void;
  className?: string;
}

export default function CertificateModal({
  certificate,
  isOpen,
  primaryAction,
  onClose,
  className,
}: CertificateModalProps) {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => setShouldAnimate(true));
      return () => cancelAnimationFrame(id);
    }

    const timerId = setTimeout(() => setShouldAnimate(false), 0);
    return () => clearTimeout(timerId);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || certificate === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, certificate, onClose]);

  if (certificate === null) return null;
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 
          ${shouldAnimate ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      <div
        className={cn(
          'relative z-10 flex max-h-[90vh] w-[92vw] flex-col overflow-hidden rounded-xl border border-border bg-popover shadow-xl duration-300 sm:w-[78vw] lg:w-[62vw]',
          shouldAnimate ? 'animate-fade-up' : 'opacity-0',
          className,
        )}
      >
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold">{`${certificate.certificate_type} CERTIFICATE for ${certificate.dataset_name}`}</h2>

            <p className="mt-1 text-sm text-muted-foreground">{`Generated on ${certificate.created_at}`}</p>
          </div>

          <button
            className="hover:cursor-pointer"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex flex-col gap-5 px-6 py-5 overflow-y-auto">
          <div className="w-full aspect-210/297">
            <iframe
              src={getCertificateFileUrl(certificate.id)}
              title={`${certificate.certificate_type} certificate for ${certificate.dataset_name}`}
              className="h-full w-full rounded-lg border border-border bg-background shadow-sm"
            />
          </div>

          <Button label="Download Certificate" onClick={primaryAction} />
        </div>
      </div>
    </div>
  );
}
