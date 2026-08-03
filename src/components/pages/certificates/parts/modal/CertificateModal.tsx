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

type CertificateFileState = 'loading' | 'ok' | 'error';

export default function CertificateModal({
  certificate,
  isOpen,
  primaryAction,
  onClose,
  className,
}: CertificateModalProps) {
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [fileState, setFileState] = useState<CertificateFileState>('loading');
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loadedCertificateId, setLoadedCertificateId] = useState<number | null>(
    null,
  );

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

    let cancelled = false;

    // Iframe onError does not fire on HTTP errors, so check the file before
    // feeding it to the PDF viewer, otherwise the raw error body renders in it
    fetch(getCertificateFileUrl(certificate.id))
      .then(async (response) => {
        if (!response.ok) throw new Error('Certificate file unavailable.');
        const contentType = response.headers.get('content-type') ?? '';
        if (!contentType.includes('pdf')) throw new Error('Not a PDF.');
        const blob = await response.blob();
        if (cancelled) return;
        setPdfUrl(URL.createObjectURL(blob));
        setFileState('ok');
        setLoadedCertificateId(certificate.id);
      })
      .catch(() => {
        if (!cancelled) {
          setFileState('error');
          setLoadedCertificateId(certificate.id);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, certificate]);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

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

  const formattedDate = new Date(certificate.created_at).toLocaleDateString(
    'en-US',
    { year: 'numeric', month: 'long', day: 'numeric' },
  );

  const isCurrentCertificate = loadedCertificateId === certificate.id;
  const state = isCurrentCertificate ? fileState : 'loading';
  const src = isCurrentCertificate ? pdfUrl : null;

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

            <p className="mt-1 text-sm text-muted-foreground">{`Generated on ${formattedDate}`}</p>
          </div>

          <button
            className="hover:cursor-pointer"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {state === 'error' ? (
            <div className="flex h-40 w-full items-center justify-center rounded-lg border border-border bg-muted/30 text-muted-foreground text-sm">
              Failed to load the certificate. The file is not available.
            </div>
          ) : state === 'loading' ? (
            <div className="flex h-40 w-full items-center justify-center rounded-lg border border-border bg-muted/30 text-muted-foreground text-sm">
              Loading certificate...
            </div>
          ) : (
            <div className="w-full aspect-210/297">
              <iframe
                src={src ?? undefined}
                title={`${certificate.certificate_type} certificate for ${certificate.dataset_name}`}
                className="h-full w-full rounded-lg border border-border bg-background shadow-sm"
              />
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-border px-6 py-4">
          <Button
            label="Download Certificate"
            onClick={primaryAction}
            disabled={state !== 'ok'}
          />
        </div>
      </div>
    </div>
  );
}
