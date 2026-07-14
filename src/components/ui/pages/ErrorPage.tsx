'use client';

import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

interface ErrorPageProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
  className?: string;
}

export function ErrorPage({
  title = 'An unexpected error occurred',
  message = 'Please try again or go back to the previous page.',
  onRetry,
  backHref,
  backLabel = 'Back',
  className,
}: ErrorPageProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 bg-card rounded-lg border shadow-sm',
        className,
      )}
      role="alert"
    >
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-6">
        <AlertTriangle className="h-8 w-8 text-destructive" />
      </div>

      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        {message}
      </p>

      <div className="flex items-center gap-3">
        {backHref && (
          <Button variant="outline" asChild>
            <Link href={backHref}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {backLabel}
            </Link>
          </Button>
        )}

        {onRetry && (
          <Button onClick={onRetry}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Try again
          </Button>
        )}
      </div>
    </div>
  );
}
