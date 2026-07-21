'use client';

import * as React from 'react';

interface FormFieldContextValue {
  fieldId: string;
  hasError: boolean;
  hasDescription: boolean;
  errId: string;
  descId: string;
}

export const FormFieldContext =
  React.createContext<FormFieldContextValue | null>(null);

export function useFormField(): FormFieldContextValue {
  const context = React.useContext(FormFieldContext);
  if (!context) {
    throw new Error('useFormField must be used within a <FormField>');
  }
  return context;
}
