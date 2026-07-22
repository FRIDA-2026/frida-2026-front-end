'use client';

import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';
import { CertificatesByDatasetItems } from '@/models/certificates/items/CertificatesByDatasetItems';
import { Download } from 'lucide-react';
import Link from 'next/link';

interface CertificateCardProps {
  groupedCertificate: CertificatesByDatasetItems;
  actions: Array<{
    label: string;
    href?: string;
    onClick?: () => void;
    onDownload?: () => void;
    disabled?: boolean;
  }>;
  className?: string;
}

export function CertificateCard({
  groupedCertificate,
  actions,
  className,
}: CertificateCardProps) {
  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-shadow',
        className,
      )}
    >
      <div className="flex grow flex-col px-5 pb-5 pt-4">
        <h3
          className="mb-2 line-clamp-2 text-lg font-semibold"
          title={groupedCertificate.dataset_name}
        >
          {groupedCertificate.dataset_name}
        </h3>

        <p className="mb-3 line-clamp-3 text-sm text-muted-foreground">
          {groupedCertificate.dataset_algorithm}
        </p>

        <div className="flex flex-wrap gap-2">
          {groupedCertificate.dataset_keywords.map((keyword) => (
            <span
              key={keyword}
              className="inline-flex items-center rounded-md border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
            >
              {keyword}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-4">
          {actions.map((action) => (
            <div key={action.label} className="flex items-center gap-2">
              {action.href ? (
                <Button
                  asChild
                  type="button"
                  className="h-10 flex-1 justify-start rounded-md bg-brand px-3 text-left text-sm font-medium text-white hover:bg-brand/90"
                  disabled={action.disabled}
                >
                  <Link href={action.href}>{action.label}</Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  className="h-10 flex-1 justify-start rounded-md bg-brand px-3 text-left text-sm font-medium text-white hover:bg-brand/90"
                  onClick={action.onClick}
                  disabled={action.disabled}
                >
                  {action.label}
                </Button>
              )}

              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-10 w-10 shrink-0 rounded-md border-border bg-secondary text-muted-foreground hover:bg-secondary/80"
                onClick={action.onDownload}
                disabled={action.disabled}
                aria-label={`Download ${action.label}`}
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
