import { cn } from '@/lib/utils';
import type * as React from 'react';

interface FormProps {
  action: (payload: FormData) => void;
  children: React.ReactNode;
  className?: string;
}

export function Form({ action, children, className }: FormProps) {
  return (
    <form
      action={action}
      noValidate
      className={cn('flex flex-col gap-8', className)}
    >
      {children}
    </form>
  );
}
