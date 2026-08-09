'use client';

import { Textarea } from '@/components/ui/shadcn/textarea';
import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';
import { forwardRef } from 'react';

interface FormTextareaInnerProps extends Omit<
  React.ComponentProps<'textarea'>,
  'error' | 'required'
> {
  error?: FormFieldProps['error'];
}

const FormTextareaInner = forwardRef<
  HTMLTextAreaElement,
  FormTextareaInnerProps
>(({ error: _error, ...textareaProps }, ref) => {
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
      data-error={hasError ? 'true' : undefined}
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

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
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
