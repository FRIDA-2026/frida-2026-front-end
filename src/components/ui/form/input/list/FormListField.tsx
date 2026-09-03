'use client';

import { Button } from '@/components/ui/shadcn/button';
import { Plus, X } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';

interface FormListFieldProps<T> extends Pick<
  FormFieldProps,
  'error' | 'description' | 'className'
> {
  name: string;
  label: string;
  required?: boolean;
  addLabel: string;
  emptyText?: string;
  renderItem: (item: T) => ReactNode;
  renderForm: (ctx: {
    onAdd: (item: T) => void;
    onCancel: () => void;
  }) => ReactNode;
}

interface FormListFieldInnerProps<T> {
  name: string;
  items: T[];
  isAdding: boolean;
  addLabel: string;
  emptyText: string;
  renderItem: (item: T) => ReactNode;
  renderForm: (ctx: {
    onAdd: (item: T) => void;
    onCancel: () => void;
  }) => ReactNode;
  onAdd: (item: T) => void;
  onCancel: () => void;
  onRemoveItem: (index: number) => void;
  onStartAdd: () => void;
}

function FormListFieldInner<T>({
  name,
  items,
  isAdding,
  addLabel,
  emptyText,
  renderItem,
  renderForm,
  onAdd,
  onCancel,
  onRemoveItem,
  onStartAdd,
}: FormListFieldInnerProps<T>) {
  const { fieldId, hasError } = useFormField();

  return (
    <div id={fieldId} className="space-y-3">
      {items.length > 0 ? (
        <ul
          data-error={hasError ? 'true' : undefined}
          className="divide-y overflow-hidden rounded-md border border-input data-[error=true]:border-destructive"
        >
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-center gap-3 px-3 py-2 text-sm"
            >
              <span className="min-w-0 flex-1">{renderItem(item)}</span>
              <button
                type="button"
                aria-label={`Remove ${addLabel} ${index + 1}`}
                className="text-muted-foreground transition-colors hover:cursor-pointer hover:text-destructive"
                onClick={() => onRemoveItem(index)}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      )}

      {isAdding ? (
        <div className="rounded-md border border-input bg-card p-4 shadow-sm">
          {renderForm({ onAdd, onCancel })}
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={onStartAdd}>
          <Plus className="h-4 w-4" />
          Add {addLabel}
        </Button>
      )}

      <input type="hidden" name={name} value={JSON.stringify(items)} />
    </div>
  );
}

/**
 * Generic list editor with an inline add form (no modal).
 *
 * Renders a hidden input with a JSON array under `name` for form actions.
 *
 * Usage:
 *   <FormListField<Owner>
 *     name="owners" label="Owners" error={fieldError('owners')}
 *     addLabel="Owner"
 *     renderItem={(o) => o.first_name}
 *     renderForm={({ onAdd, onCancel }) => <OwnerForm onAdd={onAdd} onCancel={onCancel} />}
 *   />
 */
export function FormListField<T>({
  name,
  label,
  error,
  required,
  description,
  addLabel,
  emptyText = 'No items yet.',
  renderItem,
  renderForm,
  className,
}: FormListFieldProps<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  function handleAdd(item: T) {
    setItems((prev) => [...prev, item]);
    setIsAdding(false);
  }

  function handleCancel() {
    setIsAdding(false);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function startAdd() {
    setIsAdding(true);
  }

  return (
    <FormField
      name={name}
      label={label}
      error={error}
      required={required}
      description={description}
      className={className}
    >
      <FormListFieldInner
        name={name}
        items={items}
        isAdding={isAdding}
        addLabel={addLabel}
        emptyText={emptyText}
        renderItem={renderItem}
        renderForm={renderForm}
        onAdd={handleAdd}
        onCancel={handleCancel}
        onRemoveItem={removeItem}
        onStartAdd={startAdd}
      />
    </FormField>
  );
}
