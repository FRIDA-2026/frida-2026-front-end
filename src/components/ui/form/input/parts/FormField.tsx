'use client';

import { Label } from '@/components/ui/shadcn/label';
import {
  descriptionId,
  errorId,
  formFieldId,
  type FieldError,
} from '@/lib/a11y';
import { cn } from '@/lib/utils';

import { useId, useMemo, useState } from 'react';
import { FormFieldContext } from './FormFieldContext';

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

  const hasErrorRaw = error
    ? typeof error === 'boolean'
      ? error
      : error.errors.length > 0
    : false;

  // Typing dismisses the field error until the next submit. Compared by
  // errors-array identity so toast-timer re-renders don't resurrect it.
  const errorToken: string[] | boolean | undefined =
    typeof error === 'boolean' ? error || undefined : error?.errors;
  const [dismissedToken, setDismissedToken] = useState<
    string[] | boolean | undefined
  >(undefined);

  const hasError = hasErrorRaw && dismissedToken !== errorToken;

  const errorMessage =
    typeof error === 'boolean' ? '' : (error?.errors?.[0] ?? '');

  const hasDescription = !!description;

  const contextValue = useMemo<React.ContextType<typeof FormFieldContext>>(
    () => ({ fieldId, hasError, hasDescription, errId, descId }),
    [fieldId, hasError, hasDescription, errId, descId],
  );

  return (
    <div
      className={cn(
        'flex flex-col gap-2 ',
        orientation === 'horizontal' &&
          'sm:grid sm:grid-cols-4 sm:items-center sm:gap-4 sm:space-y-0',
        className,
      )}
      onInput={() => {
        if (hasErrorRaw) setDismissedToken(errorToken);
      }}
    >
      <Label htmlFor={fieldId} className={cn(hasError && 'text-destructive')}>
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

        <FormFieldContext.Provider value={contextValue}>
          {children}
        </FormFieldContext.Provider>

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
