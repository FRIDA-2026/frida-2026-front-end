'use client';

import type { BadgeProps } from '@/components/ui/shadcn/badge';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';
import { Download } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface CertificateCardProps {
  title: string;
  subtitle?: string;
  description?: string;
  keywords?: string[];
  badge?: {
    label: string;
    tooltip?: string;
    variant?: BadgeProps['variant'];
  };
  actions?: Array<{
    label: string;
    href?: string;
    onClick?: () => void;
    onDownload?: () => void;
    disabled?: boolean;
  }>;
  headerContent?: ReactNode;
  footerLabel?: string;
  children?: ReactNode;
  className?: string;
}

export function CertificateCard({
  title,
  subtitle,
  description,
  keywords,
  badge,
  actions,
  headerContent,
  footerLabel,
  children,
  className,
}: CertificateCardProps) {
  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-shadow',
        className,
      )}
    >
      <div className="relative flex h-40 shrink-0 items-center justify-center overflow-hidden border-b border-border bg-background">
        <div className="absolute right-3 top-3 z-10">
          {badge ? (
            <Badge variant={badge.variant} tooltip={badge.tooltip}>
              {badge.label}
            </Badge>
          ) : null}
        </div>

        {headerContent}
      </div>

      <div className="flex grow flex-col px-5 pb-5 pt-4">
        <h3 className="mb-2 line-clamp-2 text-lg font-semibold" title={title}>
          {title}
        </h3>

        {subtitle ? (
          <p className="mb-1 text-sm text-muted-foreground">{subtitle}</p>
        ) : null}

        {description ? (
          <p className="mb-3 line-clamp-3 text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}

        {keywords && keywords.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword) => (
              <span
                key={keyword}
                className="inline-flex items-center rounded-md border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
              >
                {keyword}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 pt-4">
          {actions && actions.length > 0
            ? actions.map((action) => (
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
              ))
            : null}

          {footerLabel ? (
            <div className="mt-2 border-t border-border pt-3 text-xs text-muted-foreground">
              {footerLabel}
            </div>
          ) : null}

          {children ? <div>{children}</div> : null}
        </div>
      </div>
    </div>
  );
}
