'use client';

import { Badge } from '@/components/ui/shadcn/badge';
import { X } from 'lucide-react';
import {
  type ChangeEvent,
  type ChangeEventHandler,
  type KeyboardEvent,
  type KeyboardEventHandler,
  useState,
} from 'react';

import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';

interface FormTagInputProps extends Pick<
  FormFieldProps,
  'error' | 'description' | 'orientation' | 'className'
> {
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
}

interface FormTagInputInnerProps {
  name: string;
  tags: string[];
  input: string;
  placeholder: string;
  onInputChange: ChangeEventHandler<HTMLInputElement>;
  onKeyDown: KeyboardEventHandler<HTMLInputElement>;
  onRemoveTag: (tag: string) => void;
}

function FormTagInputInner({
  name,
  tags,
  input,
  placeholder,
  onInputChange,
  onKeyDown,
  onRemoveTag,
}: FormTagInputInnerProps) {
  const { fieldId, hasError, hasDescription, errId, descId } = useFormField();

  const describedBy =
    [hasError ? errId : '', hasDescription ? descId : '']
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div
      data-error={hasError ? 'true' : undefined}
      className="flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-sm transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring data-[error=true]:border-destructive"
    >
      {tags.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1 pr-1">
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            className="rounded-sm p-0.5 text-muted-foreground hover:cursor-pointer hover:text-destructive"
            onClick={() => onRemoveTag(tag)}
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <input
        id={fieldId}
        type="text"
        value={input}
        placeholder={tags.length === 0 ? placeholder : ''}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        onChange={onInputChange}
        onKeyDown={onKeyDown}
        className="min-w-24 flex-1 border-none bg-transparent outline-none placeholder:text-muted-foreground"
      />
      <input type="hidden" name={name} value={JSON.stringify(tags)} />
    </div>
  );
}

/**
 * Chip-style tag input for lists of short strings.
 *
 * Self-contained: renders a hidden input with a JSON array under `name`,
 * so it works with form actions and Zod schemas.
 *
 * Usage: <FormTagInput name="keywords" label="Keywords" error={fieldError('keywords')} />
 */
export function FormTagInput({
  name,
  label,
  error,
  required,
  description,
  orientation,
  className,
  placeholder = 'Type and press Enter',
}: FormTagInputProps) {
  const [tags, setTags] = useState<string[]>([]);
  const [input, setInput] = useState('');

  function addTag(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setTags((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
      setInput('');
    } else if (e.key === 'Backspace' && input === '') {
      setTags((prev) => prev.slice(0, -1));
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    if (value.includes(',')) {
      value.split(',').forEach((part) => addTag(part));
      setInput('');
    } else {
      setInput(value);
    }
  }

  function removeTag(target: string) {
    setTags((prev) => prev.filter((tag) => tag !== target));
  }

  return (
    <FormField
      name={name}
      label={label}
      error={error}
      required={required}
      description={description}
      orientation={orientation}
      className={className}
    >
      <FormTagInputInner
        name={name}
        tags={tags}
        input={input}
        placeholder={placeholder}
        onInputChange={handleChange}
        onKeyDown={handleKeyDown}
        onRemoveTag={removeTag}
      />
    </FormField>
  );
}
