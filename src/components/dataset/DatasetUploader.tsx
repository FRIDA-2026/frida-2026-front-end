'use client';

import { useState } from 'react';

type Props = {
  onFileSelected?: (file: File | null) => void;
  inputName?: string;
};

export default function DatasetUploader({ onFileSelected, inputName }: Props) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) {
      onFileSelected?.(null);
      setSelectedFiles([]);
      return;
    }

    const files = Array.from(e.target.files);

    setSelectedFiles(files);
    onFileSelected?.(files[0] ?? null);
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
              accept=".csv, .tsv, .json, .parquet, .sqlite, .db, .sqlite3, .xlsx, .xls, .xlsm"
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
