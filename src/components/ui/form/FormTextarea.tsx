'use client';

import { Textarea } from '@/components/ui/shadcn/textarea';
import * as React from 'react';
import { FormField, type FormFieldProps } from './FormField';
import { useFormField } from './FormFieldContext';

interface FormTextareaInnerProps extends Omit<
  React.ComponentProps<'textarea'>,
  'error' | 'required'
> {
  error?: FormFieldProps['error'];
}

const FormTextareaInner = React.forwardRef<
  HTMLTextAreaElement,
  FormTextareaInnerProps
>(({ error, ...textareaProps }, ref) => {
  const { fieldId, hasError, hasDescription, errId, descId } = useFormField();

  const describedBy =
    [hasError ? errId : '', hasDescription ? descId : '']
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <Textarea
      ref={ref}
      id={fieldId}
      aria-invalid={hasError || undefined}
      aria-describedby={describedBy}
      data-error={error ? 'true' : undefined}
      {...textareaProps}
    />
  );
});
FormTextareaInner.displayName = 'FormTextareaInner';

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
        <FormTextareaInner ref={ref} error={error} {...textareaProps} />
      </FormField>
    );
  },
);
FormTextarea.displayName = 'FormTextarea';
