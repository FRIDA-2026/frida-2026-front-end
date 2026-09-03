'use client';

import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/shadcn/input';
import { Button } from '@/components/ui/shadcn/button';
import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';
import { forwardRef, useState } from 'react';

interface FormPasswordInnerProps extends Omit<
  React.ComponentProps<'input'>,
  'error' | 'type' | 'required'
> {
  error?: FormFieldProps['error'];
  visible: boolean;
  toggleVisibility: () => void;
}

const FormPasswordInner = forwardRef<HTMLInputElement, FormPasswordInnerProps>(
  ({ error: _error, visible, toggleVisibility, ...inputProps }, ref) => {
    const { fieldId, hasError, hasDescription, errId, descId } = useFormField();

    const describedBy =
      [hasError ? errId : '', hasDescription ? descId : '']
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? 'text' : 'password'}
          id={fieldId}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          data-error={hasError ? 'true' : undefined}
          {...inputProps}
          className="pr-10"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0 h-full px-3 bg-transparent hover:bg-transparent focus-visible:ring-0 focus-visible:outline-none"
          onClick={toggleVisibility}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? (
            <EyeOff className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Eye className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>
      </div>
    );
  },
);
FormPasswordInner.displayName = 'FormPasswordInner';

interface FormPasswordProps
  extends
    Omit<React.ComponentProps<'input'>, 'error' | 'type' | 'required'>,
    Pick<FormFieldProps, 'label' | 'error' | 'description' | 'orientation'> {
  name: string;
  required?: boolean;
}

export const FormPassword = forwardRef<HTMLInputElement, FormPasswordProps>(
  (
    { label, error, required, description, orientation, ...inputProps },
    ref,
  ) => {
    const [visible, setVisible] = useState(false);

    return (
      <FormField
        name={inputProps.name}
        label={label}
        error={error}
        required={required}
        description={description}
        orientation={orientation}
      >
        <FormPasswordInner
          ref={ref}
          error={error}
          visible={visible}
          toggleVisibility={() => setVisible(!visible)}
          autoComplete={inputProps.autoComplete ?? 'current-password'}
          {...inputProps}
        />
      </FormField>
    );
  },
);
FormPassword.displayName = 'FormPassword';
