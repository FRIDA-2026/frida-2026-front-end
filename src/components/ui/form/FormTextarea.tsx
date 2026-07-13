'use client';

import { Textarea } from '@/components/ui/shadcn/textarea';
import * as React from 'react';
import { FormField, type FormFieldProps } from './FormField';

interface FormTextareaProps
  extends
    Omit<React.ComponentProps<'textarea'>, 'error' | 'required'>,
    Pick<FormFieldProps, 'label' | 'error' | 'description' | 'orientation'> {
  name: string;
  required?: boolean;
}

export const FormTextarea = React.forwardRef<
  HTMLTextAreaElement,
  FormTextareaProps
>(
  (
    {
      label,
      error,
      required,
      description,
      orientation,
      className,
      ...textareaProps
    },
    ref,
  ) => {
    return (
      <FormField
        name={textareaProps.name}
        label={label}
        error={error}
        required={required}
        description={description}
        orientation={orientation}
        className={className}
      >
        <Textarea
          ref={ref}
          {...textareaProps}
          data-error={error ? 'true' : undefined}
        />
      </FormField>
    );
  },
);
FormTextarea.displayName = 'FormTextarea';
