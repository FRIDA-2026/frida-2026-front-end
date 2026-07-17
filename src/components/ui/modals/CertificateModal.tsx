'use client';

import { Button } from '@/components/ui/shadcn/button';
import { Download } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

interface CertificateModalAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: 'default' | 'secondary' | 'outline' | 'ghost';
  disabled?: boolean;
}

interface CertificateModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  primaryAction?: CertificateModalAction;
  onClose: () => void;
  children?: ReactNode;
  className?: string;
}

export default function CertificateModal({
  isOpen,
  title,
  subtitle,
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

  if (!isOpen) return null;

  const renderDownloadAction = (action?: CertificateModalAction) => {
    if (!action) return null;

    if (action.href) {
      return (
        <Button asChild variant={action.variant ?? 'default'} disabled={action.disabled}>
          <Link href={action.href}>
            <Download className="h-4 w-4" />
            {action.label}
          </Link>
        </Button>
      );
    }

    return (
      <Button
        type="button"
        variant={action.variant ?? 'default'}
        onClick={action.onClick}
        disabled={action.disabled}
      >
        <Download className="h-4 w-4" />
        {action.label}
      </Button>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${
          shouldAnimate ? 'opacity-100' : 'opacity-0'
        }`}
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
            {title && (
              <h2 className="text-xl font-semibold">
                {title}
          </h2>
            )}

            {subtitle && (
              <p className="mt-1 text-sm text-muted-foreground">
            {subtitle}
              </p>
          )}
          </div>

         <Button
              variant="ghost"
             size="icon"
              onClick={onClose}
              aria-label="Close modal"
            >
            <X className="h-5 w-5" />
        </Button>
      </div>

        <div className="space-y-6 overflow-y-auto px-6 py-5">
          <div className="rounded-lg border border-border bg-background p-3 shadow-sm">
            <div className="overflow-hidden rounded-md border border-border bg-[#f7f3ea]">
              <div className="relative min-h-[320px] p-5 sm:p-6">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(215,169,81,0.22),transparent_30%),radial-gradient(circle_at_top_right,rgba(32,32,32,0.18),transparent_35%),linear-gradient(180deg,rgba(255,255,255,0.75),rgba(255,255,255,0.5))]" />

                <div className="relative flex min-h-[290px] flex-col overflow-hidden rounded-sm border border-[#d8c28a] bg-[linear-gradient(180deg,#fffdf8,#fffaf0)] p-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.8)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#d7b34d] bg-[#1f1f1f] text-[#f4cf71] shadow-sm">
                        <span className="text-lg font-black">★</span>
                      </div>

                      <div>
                        <p className="text-2xl font-semibold tracking-[0.28em] text-[#2f2a1d]">
                          CERTIFICATE
                        </p>
                        <p className="text-[11px] font-medium tracking-[0.45em] text-[#6a5c3d]">
                          OF PARTICIPATION
                        </p>
                      </div>
                    </div>

                    <div className="h-14 w-14 rounded-full border border-[#d7b34d]/60 bg-[radial-gradient(circle,rgba(215,179,77,0.35),transparent_70%)]" />
                  </div>

                  <div className="mt-10 text-center">
                    <p className="text-xs uppercase tracking-[0.35em] text-[#7a6b4a]">
                      This certificate is proudly presented to
                    </p>
                    <p className="mt-4 text-4xl italic text-[#d4a642] sm:text-5xl">
                      Dataset da Silva
                    </p>
                    <div className="mx-auto mt-3 h-px w-4/5 bg-[#b8a37a]" />

                    <p className="mx-auto mt-6 max-w-md text-[11px] leading-5 text-[#62533a] sm:text-xs">
                      Certificate of deletion post anonymization process for the
                      dataset. This preview simulates the final document that
                      will be provided by the back-end.
                    </p>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-4 pt-8 text-[10px] text-[#4f4634]">
                    <div>
                      <div className="h-px w-28 bg-[#7c6a48]" />
                      <p className="mt-2 font-semibold uppercase tracking-[0.3em]">
                        FRIDA 2026
                      </p>
                      <p className="mt-1 text-[#7d6f52]">Issued digitally</p>
                    </div>

                    <div className="text-right">
                      <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#d7b34d] bg-[#1f1f1f] text-[#f4cf71]">
                        <span className="text-2xl">✓</span>
                      </div>
                      <p className="font-semibold uppercase tracking-[0.25em]">
                        Verified
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-border px-6 py-5">
          <div className="ml-auto flex flex-wrap gap-3">
            {primaryAction ? (
              renderDownloadAction(primaryAction)
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
