'use client';

import { useState, createElement } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  FileJson,
  Database,
  File as FileIcon,
  AlertCircle,
  Trash2,
} from 'lucide-react';

type Props = {
  onFileSelected?: (file: File | null) => void;
  onFileError?: (message: string | null) => void;
  inputName?: string;
  allowedFormats?: string[];
  maxFileSizeBytes?: number;
};

const extensionMap: Record<string, string[]> = {
  csv: ['.csv', '.tsv'],
  xlsx: ['.xlsx', '.xlsm'],
  xls: ['.xls'],
  json: ['.json'],
  parquet: ['.parquet'],
  sqlite: ['.sqlite', '.db', '.sqlite3'],
};

const formatLabels: Record<string, string> = {
  csv: 'CSV',
  xlsx: 'Excel',
  xls: 'Excel',
  json: 'JSON',
  parquet: 'Parquet',
  sqlite: 'SQLite',
};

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

  const formats =
    allowedFormats && allowedFormats.length > 0
      ? allowedFormats
      : ['csv', 'xlsx', 'xls', 'json', 'parquet', 'sqlite'];

  const extensions = formats.flatMap(
    (fmt) => extensionMap[fmt.toLowerCase()] || [`.${fmt.toLowerCase()}`],
  );
  const acceptString = extensions.join(', ');

  const uniqueLabels = Array.from(
    new Set(
      formats.map(
        (fmt) => formatLabels[fmt.toLowerCase()] || fmt.toUpperCase(),
      ),
    ),
  );

  function validateAndSelectFile(file: File | null) {
    if (!file) {
      setSelectedFile(null);
      setErrorMessage(null);
      onFileSelected?.(null);
<<<<<<< HEAD
      onFileError?.(null);
=======
>>>>>>> 6d0162c (feat(uploader): enhance file upload with drag-and-drop, dynamic size limit, and avalaible formats)
      return;
    }

    const fileName = file.name;
    const dotIndex = fileName.lastIndexOf('.');
    if (dotIndex === -1) {
<<<<<<< HEAD
      const msg = 'Invalid file: no extension found.';
      setErrorMessage(msg);
      setSelectedFile(null);
      onFileSelected?.(null);
      onFileError?.(msg);
=======
      setErrorMessage('Invalid file: no extension found.');
      setSelectedFile(null);
      onFileSelected?.(null);
>>>>>>> 6d0162c (feat(uploader): enhance file upload with drag-and-drop, dynamic size limit, and avalaible formats)
      return;
    }

    const ext = fileName.substring(dotIndex).toLowerCase();
    if (!extensions.includes(ext)) {
<<<<<<< HEAD
      const msg = `Invalid file extension "${ext}". Allowed: ${acceptString}`;
      setErrorMessage(msg);
      setSelectedFile(null);
      onFileSelected?.(null);
      onFileError?.(msg);
=======
      setErrorMessage(
        `Invalid file extension "${ext}". Allowed: ${acceptString}`,
      );
      setSelectedFile(null);
      onFileSelected?.(null);
>>>>>>> 6d0162c (feat(uploader): enhance file upload with drag-and-drop, dynamic size limit, and avalaible formats)
      return;
    }

    const limitBytes = maxFileSizeBytes || 6 * 1024 * 1024;
    if (file.size > limitBytes) {
<<<<<<< HEAD
      const msg = `File size exceeds limit of ${formatFileSize(limitBytes)}.`;
      setErrorMessage(msg);
      setSelectedFile(null);
      onFileSelected?.(null);
      onFileError?.(msg);
=======
      setErrorMessage(
        `File size exceeds limit of ${formatFileSize(limitBytes)}.`,
      );
      setSelectedFile(null);
      onFileSelected?.(null);
>>>>>>> 6d0162c (feat(uploader): enhance file upload with drag-and-drop, dynamic size limit, and avalaible formats)
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    onFileSelected?.(file);
<<<<<<< HEAD
    onFileError?.(null);
=======
>>>>>>> 6d0162c (feat(uploader): enhance file upload with drag-and-drop, dynamic size limit, and avalaible formats)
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

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getFormatIcon(file: File | null) {
    if (!file) return UploadCloud;
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.csv') || fileName.endsWith('.tsv')) {
      return FileSpreadsheet;
    }
    if (
      fileName.endsWith('.xlsx') ||
      fileName.endsWith('.xls') ||
      fileName.endsWith('.xlsm')
    ) {
      return FileSpreadsheet;
    }
    if (fileName.endsWith('.json')) {
      return FileJson;
    }
    if (fileName.endsWith('.parquet')) {
      return Database;
    }
    if (
      fileName.endsWith('.sqlite') ||
      fileName.endsWith('.db') ||
      fileName.endsWith('.sqlite3')
    ) {
      return Database;
    }
    return FileIcon;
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
                Max file size: {formatFileSize(maxFileSizeBytes || 6 * 1024 * 1024)}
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
              {createElement(getFormatIcon(selectedFile), { className: 'h-6 w-6' })}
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

          <button
            type="button"
            onClick={() => validateAndSelectFile(null)}
            className="p-2 hover:bg-muted text-muted-foreground hover:text-destructive rounded-lg transition-colors cursor-pointer"
            title="Remove file"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2 text-xs text-destructive pl-1 animate-shake">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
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
