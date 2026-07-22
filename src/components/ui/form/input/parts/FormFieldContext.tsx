'use client';

import { createContext, useContext } from 'react';

interface FormFieldContextValue {
  fieldId: string;
  hasError: boolean;
  hasDescription: boolean;
  errId: string;
  descId: string;
}

export const FormFieldContext = createContext<FormFieldContextValue | null>(
  null,
);

export function useFormField(): FormFieldContextValue {
  const context = useContext(FormFieldContext);
  if (!context) {
    throw new Error('useFormField must be used within a <FormField>');
  }
  return context;
}
