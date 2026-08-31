'use client';

import { useState, useRef, createElement } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  UploadCloud,
  FileSpreadsheet,
  FileJson,
  Database,
  File as FileIcon,
  RefreshCw,
} from 'lucide-react';
import type { DatasetFormat } from '@/models/api/contracts';
import {
  FORMAT_LABELS,
  FORMAT_EXTENSIONS,
} from '@/models/dataset/DatasetFormatOptions';

type Props = {
  onFileSelected?: (file: File | null) => void;
  onFileError?: (message: string | null) => void;
  inputName?: string;
  allowedFormats?: string[];
  maxFileSizeBytes?: number;
};

const EXTENSION_ICONS: Record<string, LucideIcon> = {
  '.csv': FileSpreadsheet,
  '.tsv': FileSpreadsheet,
  '.xlsx': FileSpreadsheet,
  '.xls': FileSpreadsheet,
  '.xlsm': FileSpreadsheet,
  '.json': FileJson,
  '.parquet': Database,
  '.sqlite': Database,
  '.db': Database,
  '.sqlite3': Database,
};

function getFormatIcon(file: File | null): LucideIcon {
  if (!file) return UploadCloud;
  const dotIndex = file.name.lastIndexOf('.');
  if (dotIndex === -1) return FileIcon;
  const ext = file.name.substring(dotIndex).toLowerCase();
  return EXTENSION_ICONS[ext] ?? FileIcon;
}

export default function DatasetUploader({
  onFileSelected,
  onFileError,
  inputName,
  allowedFormats,
  maxFileSizeBytes,
}: Props) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const formats =
    allowedFormats && allowedFormats.length > 0
      ? allowedFormats
      : ['csv', 'xlsx', 'xls', 'json', 'parquet', 'sqlite'];

  const extensions = formats.flatMap((fmt) => {
    const cleanFmt = fmt.startsWith('.') ? fmt.substring(1) : fmt;
    return (
      FORMAT_EXTENSIONS[cleanFmt.toLowerCase()] || [
        `.${cleanFmt.toLowerCase()}`,
      ]
    );
  });
  const acceptString = extensions.join(', ');

  const uniqueLabels = Array.from(
    new Set(
      formats.map((fmt) => {
        const cleanFmt = fmt.startsWith('.') ? fmt.substring(1) : fmt;
        const lower = cleanFmt.toLowerCase();
        return (
          FORMAT_LABELS[lower as DatasetFormat] ||
          (lower === 'xls' ? 'Excel' : cleanFmt.toUpperCase())
        );
      }),
    ),
  );

  function validateAndSelectFile(file: File | null) {
    if (!file) {
      setSelectedFile(null);
      setErrorMessage(null);
      onFileSelected?.(null);
      onFileError?.(null);
      return;
    }

    const fileName = file.name;
    const dotIndex = fileName.lastIndexOf('.');
    if (dotIndex === -1) {
      const msg = 'Invalid file: no extension found.';
      setErrorMessage(msg);
      setSelectedFile(null);
      onFileSelected?.(null);
      onFileError?.(msg);
      return;
    }

    const ext = fileName.substring(dotIndex).toLowerCase();
    if (!extensions.includes(ext)) {
      const msg = `Unsupported format "${ext}". Supported formats: ${formats.map((f) => (f.startsWith('.') ? f : `.${f}`)).join(', ')}. Please select the file again.`;
      setErrorMessage(msg);
      setSelectedFile(null);
      onFileSelected?.(null);
      onFileError?.(msg);
      return;
    }

    const limitBytes = maxFileSizeBytes || 6 * 1024 * 1024;
    if (file.size > limitBytes) {
      const msg = `File size exceeds limit of ${formatFileSize(limitBytes)}.`;
      setErrorMessage(msg);
      setSelectedFile(null);
      onFileSelected?.(null);
      onFileError?.(msg);
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    onFileError?.(null);
    onFileSelected?.(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    validateAndSelectFile(file);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      validateAndSelectFile(file);
    }
  }

  function handleReplaceClick() {
    if (replaceInputRef.current) {
      replaceInputRef.current.value = '';
      replaceInputRef.current.click();
    }
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className="flex flex-col gap-2 w-full text-foreground">
      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
            isDragging
              ? 'border-brand bg-brand/5 scale-[0.99] shadow-inner'
              : errorMessage
                ? 'border-destructive/40 bg-destructive/[0.02] hover:border-destructive'
                : 'border-border bg-card hover:border-brand/40 hover:bg-brand/[0.02]'
          }`}
        >
          <div className="flex flex-col items-center gap-3 pointer-events-none">
            <div
              className={`p-3 rounded-full shadow-sm transition-colors duration-300 ${
                isDragging
                  ? 'bg-brand/10 text-brand'
                  : errorMessage
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              <UploadCloud className="h-8 w-8 animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                Drag and drop your dataset here, or{' '}
                <span className="text-brand hover:underline">browse</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Max file size:{' '}
                {formatFileSize(maxFileSizeBytes || 6 * 1024 * 1024)}
              </p>
              <p className="text-[10px] text-muted-foreground/60 mt-1">
                No file selected
              </p>
            </div>
          </div>

          <input
            type="file"
            name={inputName}
            onChange={handleFileChange}
            accept={acceptString}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      ) : (
        <div className="flex items-center justify-between border border-border bg-card rounded-xl p-4 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-brand/10 text-brand rounded-lg">
              {createElement(getFormatIcon(selectedFile), {
                className: 'h-6 w-6',
              })}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>

          <div>
            <input
              ref={replaceInputRef}
              type="file"
              name={inputName}
              onChange={handleFileChange}
              accept={acceptString}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleReplaceClick}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors cursor-pointer border border-border"
              title="Replace file"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Replace file</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5 pl-1 pt-1">
        <span className="text-xs text-muted-foreground mr-0.5">
          Supported formats:
        </span>
        {uniqueLabels.map((label) => (
          <span
            key={label}
            className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-muted text-muted-foreground border border-border transition-colors duration-200 hover:bg-muted/80"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
