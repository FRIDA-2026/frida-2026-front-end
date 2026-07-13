'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/shadcn/input';
import { Button } from '@/components/ui/shadcn/button';
import { FormField, type FormFieldProps } from './FormField';

interface FormPasswordProps
  extends
    Omit<React.ComponentProps<'input'>, 'error' | 'type' | 'required'>,
    Pick<FormFieldProps, 'label' | 'error' | 'description' | 'orientation'> {
  name: string;
  required?: boolean;
}

export const FormPassword = React.forwardRef<
  HTMLInputElement,
  FormPasswordProps
>(
  (
    { label, error, required, description, orientation, ...inputProps },
    ref,
  ) => {
    const [visible, setVisible] = React.useState(false);

    return (
      <FormField
        name={inputProps.name}
        label={label}
        error={error}
        required={required}
        description={description}
        orientation={orientation}
      >
        <div className="relative">
          <Input
            ref={ref}
            type={visible ? 'text' : 'password'}
            autoComplete={inputProps.autoComplete ?? 'current-password'}
            data-error={error ? 'true' : undefined}
            {...inputProps}
            className="pr-10"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-full px-3 bg-transparent hover:bg-transparent focus-visible:ring-0 focus-visible:outline-none"
            onClick={() => setVisible(!visible)}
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
      </FormField>
    );
  },
);
FormPassword.displayName = 'FormPassword';
