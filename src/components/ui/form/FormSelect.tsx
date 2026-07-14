'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';
import { formFieldId } from '@/lib/a11y';
import * as React from 'react';
import { useId } from 'react';
import { FormField, type FormFieldProps } from './FormField';

interface SelectOption {
  label: string;
  value: string;
}

interface FormSelectProps extends Pick<
  FormFieldProps,
  'label' | 'error' | 'required' | 'description' | 'orientation'
> {
  name: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  defaultValue?: string;
  disabled?: boolean;
}

export function FormSelect({
  name,
  label,
  error,
  required,
  description,
  orientation,
  placeholder = 'Select...',
  options,
  value: controlledValue,
  onValueChange,
  defaultValue,
  disabled,
}: FormSelectProps) {
  const autoId = useId();
  const fieldId = formFieldId(name, autoId);
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '');

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const hasError = error
    ? typeof error === 'boolean'
      ? error
      : error.errors.length > 0
    : false;

  function handleChange(newValue: string) {
    if (!isControlled) setInternalValue(newValue);
    onValueChange?.(newValue);
  }

  return (
    <FormField
      name={name}
      label={label}
      error={error}
      required={required}
      description={description}
      orientation={orientation}
      forceId={autoId}
    >
      <div>
        <Select
          value={currentValue || undefined}
          onValueChange={handleChange}
          disabled={disabled}
        >
          <SelectTrigger
            id={fieldId}
            data-error={hasError ? 'true' : undefined}
            className={
              hasError
                ? 'border-destructive focus-visible:ring-destructive'
                : ''
            }
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input type="hidden" name={name} value={currentValue ?? ''} />
      </div>
    </FormField>
  );
}
FormSelect.displayName = 'FormSelect';
