'use client';

import { Label } from '@/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import { descriptionId, errorId } from '@/lib/a11y';
import { cn } from '@/lib/utils';
import { useId } from 'react';

interface RadioOption {
  label: string;
  value: string;
}

interface FormRadioGroupProps {
  name: string;
  label: string;
  options: RadioOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  error?: { errors: string[] } | boolean;
  required?: boolean;
  description?: string;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  className?: string;
}

export function FormRadioGroup({
  name,
  label,
  options,
  value,
  onValueChange,
  error,
  required,
  description,
  orientation = 'vertical',
  disabled,
  className,
}: FormRadioGroupProps) {
  const autoId = useId();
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
    <fieldset
      className={cn('space-y-2', className)}
      aria-invalid={hasError || undefined}
      aria-describedby={
        [hasError ? errId : '', description ? descId : '']
          .filter(Boolean)
          .join(' ') || undefined
      }
    >
      <legend
        className={cn(
          'text-sm font-medium leading-none mb-2',
          hasError && 'text-destructive',
        )}
      >
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </legend>

      {description && (
        <p id={descId} className="text-sm text-muted-foreground">
          {description}
        </p>
      )}

      <RadioGroup
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        className={cn(
          orientation === 'horizontal'
            ? 'flex flex-wrap gap-4'
            : 'flex flex-col gap-2',
        )}
      >
        {options.map((opt) => {
          const optId = `${autoId}-${opt.value}`;
          return (
            <div key={opt.value} className="flex items-center gap-2">
              <RadioGroupItem value={opt.value} id={optId} />
              <Label htmlFor={optId} className="font-normal">
                {opt.label}
              </Label>
            </div>
          );
        })}
      </RadioGroup>

      {hasError && errorMessage && (
        <p id={errId} role="alert" className="text-xs text-destructive mt-0.5">
          {errorMessage}
        </p>
      )}
    </fieldset>
  );
}
FormRadioGroup.displayName = 'FormRadioGroup';
