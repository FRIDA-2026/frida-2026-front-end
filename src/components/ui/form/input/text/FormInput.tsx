'use client';

import { Input } from '@/components/ui/shadcn/input';
import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';
import { forwardRef } from 'react';

interface FormInputInnerProps extends Omit<
  React.ComponentProps<'input'>,
  'error' | 'required'
> {
  error?: FormFieldProps['error'];
}

const FormInputInner = forwardRef<HTMLInputElement, FormInputInnerProps>(
  ({ error: _error, ...inputProps }, ref) => {
    const { fieldId, hasError, hasDescription, errId, descId } = useFormField();

    const describedBy =
      [hasError ? errId : '', hasDescription ? descId : '']
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <Input
        ref={ref}
        id={fieldId}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        data-error={hasError ? 'true' : undefined}
        {...inputProps}
      />
    );
  },
);
FormInputInner.displayName = 'FormInputInner';

interface FormInputProps
  extends
    Omit<React.ComponentProps<'input'>, 'error' | 'required'>,
    Pick<FormFieldProps, 'label' | 'error' | 'description' | 'orientation'> {
  name: string;
  required?: boolean;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  (
    {
      label,
      error,
      required,
      description,
      orientation,
      className,
      ...inputProps
    },
    ref,
  ) => {
    return (
      <FormField
        name={inputProps.name}
        label={label}
        error={error}
        required={required}
        description={description}
        orientation={orientation}
        className={className}
      >
        <FormInputInner ref={ref} error={error} {...inputProps} />
      </FormField>
    );
  },
);
FormInput.displayName = 'FormInput';
