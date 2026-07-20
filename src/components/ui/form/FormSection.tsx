import { cn } from '@/lib/utils';
import type * as React from 'react';

interface FormSectionProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormSection({ title, children, className }: FormSectionProps) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-5',
        className,
      )}
    >
      {title && <h3 className="text-lg font-semibold">{title}</h3>}
      {children}
    </div>
  );
}
