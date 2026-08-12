'use client';

import { useState } from 'react';
import { SUPPORTED_UPLOAD_EXTENSIONS } from '@/models/dataset/SupportedUploadExtensions';

function unsupportedFormatMessage(extension: string): string {
  return `Unsupported format ".${extension || 'unknown'}". Supported formats: ${SUPPORTED_UPLOAD_EXTENSIONS.join(', ')}. Please select the file again.`;
}

type Props = {
  onFileSelected?: (file: File | null) => void;
  onFileError?: (message: string | null) => void;
  inputName?: string;
};

export default function DatasetUploader({
  onFileSelected,
  onFileError,
  inputName,
}: Props) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    // reset so re-picking the same file still fires change
    e.target.value = '';

    if (!file) {
      onFileSelected?.(null);
      onFileError?.(null);
      setSelectedFiles([]);
      return;
    }

    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!SUPPORTED_UPLOAD_EXTENSIONS.includes(extension)) {
      onFileSelected?.(null);
      onFileError?.(unsupportedFormatMessage(extension));
      setSelectedFiles([]);
      return;
    }

    onFileError?.(null);
    setSelectedFiles([file]);
    onFileSelected?.(file);
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-col gap-3 rounded-lg border border-input bg-card p-1 shadow-sm">
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 bg-card border border-input rounded-md px-3 py-1 cursor-pointer">
            <span className="text-sm text-foreground">Upload dataset</span>

            <input
              type="file"
              name={inputName}
              onChange={handleFileChange}
              accept={SUPPORTED_UPLOAD_EXTENSIONS.map((ext) => `.${ext}`).join(
                ', ',
              )}
              className="hidden"
            />
          </label>

          <span className="text-sm text-muted-foreground truncate">
            {selectedFiles.length > 0
              ? selectedFiles
                  .map((file) => `${file.name} (${formatFileSize(file.size)})`)
                  .join(', ')
              : 'No file selected'}
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground pl-1 pt-1">
        Supported formats: CSV, Excel, JSON, Parquet, SQLite
      </p>
    </div>
  );
}
