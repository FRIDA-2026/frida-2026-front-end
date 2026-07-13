export interface FieldError {
  errors: string[];
}

export function getFieldError(
  details: Record<string, { errors: string[] }> | undefined,
  fieldName: string,
): FieldError | undefined {
  if (!details) return undefined;
  const field = details[fieldName];
  return field ? { errors: field.errors } : undefined;
}

export function ariaErrorProps(
  error: FieldError | undefined,
  fieldId: string,
): {
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
} {
  if (!error) return {};
  return {
    'aria-invalid': true,
    'aria-describedby': `${fieldId}-error`,
  };
}

export function formFieldId(name: string, id: string): string {
  return `${id}-${name}`;
}

export function errorId(name: string, id: string): string {
  return `${formFieldId(name, id)}-error`;
}

export function descriptionId(name: string, id: string): string {
  return `${formFieldId(name, id)}-description`;
}
