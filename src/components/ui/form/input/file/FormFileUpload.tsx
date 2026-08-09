'use client';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { ImageIcon, X } from 'lucide-react';
import Image from 'next/image';
import {
  type ChangeEvent,
  type DragEvent,
  type RefObject,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';
import { FormField, type FormFieldProps } from '../parts/FormField';
import { useFormField } from '../parts/FormFieldContext';

interface FormFileUploadProps extends Pick<
  FormFieldProps,
  'error' | 'description' | 'orientation' | 'className'
> {
  name: string;
  label: string;
  required?: boolean;
  accept?: string;
  maxSizeMB?: number;
  emptyText?: string;
}

interface FormFileUploadInnerProps {
  name: string;
  label: string;
  accept: string;
  maxSizeMB: number;
  emptyText: string;
  file: File | null;
  previewUrl: string | null;
  isDragging: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onBrowse: () => void;
  onDragOver: (e: DragEvent<HTMLButtonElement>) => void;
  onDragLeave: () => void;
  onDrop: (e: DragEvent<HTMLButtonElement>) => void;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

function FormFileUploadInner({
  name,
  label,
  accept,
  maxSizeMB,
  emptyText,
  file,
  previewUrl,
  isDragging,
  inputRef,
  onBrowse,
  onDragOver,
  onDragLeave,
  onDrop,
  onChange,
  onRemove,
}: FormFileUploadInnerProps) {
  const { fieldId, hasError, hasDescription, errId, descId } = useFormField();

  const describedBy =
    [hasError ? errId : '', hasDescription ? descId : '']
      .filter(Boolean)
      .join(' ') || undefined;

  const dropzoneClasses = cn(
    'flex h-44 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-card text-sm text-muted-foreground transition-colors hover:cursor-pointer',
    isDragging
      ? 'border-brand bg-muted/50'
      : hasError
        ? 'border-destructive'
        : 'border-input hover:border-brand',
  );

  return (
    <div data-error={hasError ? 'true' : undefined}>
      <input
        ref={inputRef}
        id={fieldId}
        className="hidden"
        type="file"
        name={name}
        accept={accept}
        aria-describedby={describedBy}
        onChange={onChange}
      />

      {file && previewUrl ? (
        <div className="flex items-center gap-4 rounded-lg border border-input bg-card p-3 shadow-sm">
          <Image
            src={previewUrl}
            alt={`${label} preview`}
            width={80}
            height={80}
            unoptimized
            className="h-20 w-20 rounded-md object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {file.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <button
            type="button"
            aria-label={`Remove ${label}`}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:cursor-pointer hover:bg-destructive/10 hover:text-destructive"
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={dropzoneClasses}
          onClick={onBrowse}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <ImageIcon className="h-8 w-8" />
          <p className="px-4 text-center font-medium">{emptyText}</p>
          <p className="text-xs">Up to {maxSizeMB}MB</p>
        </button>
      )}
    </div>
  );
}

/**
 * File upload field with click or drag-and-drop and image preview.
 *
 * Renders a hidden file input under `name`, so it works with form actions.
 *
 * Usage: <FormFileUpload name="image_file" label="Cover Image" error={fieldError('image_file')} />
 */
export function FormFileUpload({
  name,
  label,
  error,
  required,
  description,
  orientation,
  className,
  accept = 'image/*',
  maxSizeMB = 5,
  emptyText = 'Click to upload or drag and drop a file.',
}: FormFileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const toast = useToast();

  function selectFile(next: File | undefined) {
    if (!next) return;
    if (next.size > maxSizeMB * 1024 * 1024) {
      toast.error(`File exceeds ${maxSizeMB}MB. Select a smaller file.`);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(next));
    setFile(next);
    // Keep the hidden input in sync so the file ships with the form submit.
    // Needed for drag-and-drop, which never populates the input natively.
    if (inputRef.current) {
      const transfer = new DataTransfer();
      transfer.items.add(next);
      inputRef.current.files = transfer.files;
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    selectFile(e.target.files?.[0]);
  }

  function handleDrop(e: DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setIsDragging(false);
    selectFile(e.dataTransfer.files?.[0]);
  }

  function handleDragOver(e: DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function removeFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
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
      <FormFileUploadInner
        name={name}
        label={label}
        accept={accept}
        maxSizeMB={maxSizeMB}
        emptyText={emptyText}
        file={file}
        previewUrl={previewUrl}
        isDragging={isDragging}
        inputRef={inputRef}
        onBrowse={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onChange={handleChange}
        onRemove={removeFile}
      />
    </FormField>
  );
}
