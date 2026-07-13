'use client';

import { Checkbox } from '@/components/ui/shadcn/checkbox';
import { Label } from '@/components/ui/shadcn/label';
import { descriptionId, errorId, formFieldId } from '@/lib/a11y';
import { cn } from '@/lib/utils';
import { useId } from 'react';

interface FormCheckboxProps {
  name: string;
  label: string;
  description?: string;
  error?: { errors: string[] } | boolean;
  required?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function FormCheckbox({
  name,
  label,
  description,
  error,
  required,
  checked,
  onCheckedChange,
  disabled,
  className,
}: FormCheckboxProps) {
  const autoId = useId();
  const fieldId = formFieldId(name, autoId);
  const errId = errorId(name, autoId);
  const descId = descriptionId(name, autoId);
  const hasError = error
    ? typeof error === 'boolean'
      ? error
      : error.errors.length > 0
    : false;
  const errorMessage =
    typeof error === 'boolean' ? '' : (error?.errors?.[0] ?? '');

  return (
    <div className={cn('flex items-start gap-3', className)}>
      <Checkbox
        id={fieldId}
        name={name}
        className="mt-1"
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        required={required}
        aria-invalid={hasError || undefined}
        aria-describedby={
          [hasError ? errId : '', description ? descId : '']
            .filter(Boolean)
            .join(' ') || undefined
        }
      />

      <div className="space-y-1">
        <Label
          htmlFor={fieldId}
          className={cn(
            'font-normal leading-tight',
            hasError && 'text-destructive',
            disabled && 'opacity-70',
          )}
        >
          {label}
          {required && (
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          )}
        </Label>

        {description && (
          <p id={descId} className="text-sm text-muted-foreground">
            {description}
          </p>
        )}

        {hasError && errorMessage && (
          <p
            id={errId}
            role="alert"
            className="text-xs text-destructive mt-0.5"
          >
            {errorMessage}
          </p>
        )}
      </div>
    </div>
  );
}
FormCheckbox.displayName = 'FormCheckbox';
