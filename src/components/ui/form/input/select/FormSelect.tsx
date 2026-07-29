'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';
import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';
import { useId, useState } from 'react';

interface SelectOption {
  label: string;
  value: string;
}

interface FormSelectInnerProps {
  name: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  defaultValue?: string;
  disabled?: boolean;
  hasError: boolean;
  fieldId: string;
}

function FormSelectInner({
  name,
  placeholder = 'Select...',
  options,
  value: controlledValue,
  onValueChange,
  defaultValue,
  disabled,
  hasError,
  fieldId,
}: FormSelectInnerProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  function handleChange(newValue: string) {
    if (!isControlled) setInternalValue(newValue);
    onValueChange?.(newValue);
  }

  return (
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
            hasError ? 'border-destructive focus-visible:ring-destructive' : ''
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
  );
}

function FormSelectContextBridge({
  children,
}: {
  children: (ctx: ReturnType<typeof useFormField>) => React.ReactNode;
}) {
  const context = useFormField();
  return <>{children(context)}</>;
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
  placeholder,
  options,
  value,
  onValueChange,
  defaultValue,
  disabled,
}: FormSelectProps) {
  const autoId = useId();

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
      <FormSelectContextBridge>
        {(context) => (
          <FormSelectInner
            name={name}
            placeholder={placeholder}
            options={options}
            value={value}
            onValueChange={onValueChange}
            defaultValue={defaultValue}
            disabled={disabled}
            hasError={context.hasError}
            fieldId={context.fieldId}
          />
        )}
      </FormSelectContextBridge>
    </FormField>
  );
}
FormSelect.displayName = 'FormSelect';
