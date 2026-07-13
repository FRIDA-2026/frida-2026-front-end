'use client';

import { Input } from '@/components/ui/shadcn/input';
import * as React from 'react';
import { FormField, type FormFieldProps } from './FormField';

interface FormInputProps
  extends
    Omit<React.ComponentProps<'input'>, 'error' | 'required'>,
    Pick<FormFieldProps, 'label' | 'error' | 'description' | 'orientation'> {
  name: string;
  required?: boolean;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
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
        <Input
          ref={ref}
          {...inputProps}
          data-error={error ? 'true' : undefined}
        />
      </FormField>
    );
  },
);
FormInput.displayName = 'FormInput';
