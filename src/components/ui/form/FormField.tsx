'use client';

import { Label } from '@/components/ui/shadcn/label';
import {
  descriptionId,
  errorId,
  formFieldId,
  type FieldError,
} from '@/lib/a11y';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { useId } from 'react';

export interface FormFieldProps {
  name: string;
  label: string;
  error?: FieldError | boolean;
  required?: boolean;
  description?: string;
  children: React.ReactNode;
  orientation?: 'vertical' | 'horizontal';
  className?: string;
  forceId?: string;
}

export function FormField({
  name,
  label,
  error,
  required = false,
  description,
  children,
  orientation = 'vertical',
  className,
  forceId,
}: FormFieldProps) {
  const autoId = useId();
  const id = forceId ?? autoId;
  const fieldId = formFieldId(name, id);
  const errId = errorId(name, id);
  const descId = descriptionId(name, id);

  const hasError = error
    ? typeof error === 'boolean'
      ? error
      : error.errors.length > 0
    : false;

  const errorMessage =
    typeof error === 'boolean' ? '' : (error?.errors?.[0] ?? '');

  return (
    <div
      className={cn(
        'flex flex-col gap-2 ',
        orientation === 'horizontal' &&
          'sm:grid sm:grid-cols-4 sm:items-start sm:gap-4 sm:space-y-0',
        className,
      )}
    >
      <Label
        htmlFor={fieldId}
        className={cn(
          orientation === 'horizontal' && 'sm:pt-1.5',
          hasError && 'text-destructive',
        )}
      >
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <div className={cn(orientation === 'horizontal' && 'sm:col-span-3')}>
        {description && (
          <p id={descId} className="text-sm text-muted-foreground mb-2">
            {description}
          </p>
        )}

        {React.isValidElement(children)
          ? React.cloneElement(
              children as React.ReactElement<{
                id?: string;
                'aria-invalid'?: boolean;
                'aria-describedby'?: string;
              }>,
              {
                id: fieldId,
                ...(hasError && { 'aria-invalid': true }),
                ...((hasError || description) && {
                  'aria-describedby': [
                    hasError ? errId : '',
                    description ? descId : '',
                  ]
                    .filter(Boolean)
                    .join(' '),
                }),
              },
            )
          : children}

        {hasError && errorMessage && (
          <p
            id={errId}
            role="alert"
            className="text-xs text-destructive mt-0.5"
          >
            {errorMessage}
          </p>
        )}

        {hasError && !errorMessage && (
          <p
            id={errId}
            role="alert"
            className="text-xs text-destructive mt-0.5"
          >
            Invalid field
          </p>
        )}
      </div>
    </div>
  );
}
