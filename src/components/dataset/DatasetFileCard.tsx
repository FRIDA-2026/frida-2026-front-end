'use client';

import { createElement, type ChangeEvent, type RefObject } from 'react';
import { FORMAT_ICONS } from '@/models/dataset/DatasetFormatOptions';
import { File as FileIcon, CheckCircle2, RefreshCw } from 'lucide-react';

export interface DatasetFileCardProps {
  variant: 'uploaded' | 'pending';
  fileName: string;
  fileSize?: number;
  format?: string;
  description?: string;
  inputName?: string;
  acceptString?: string;
  replaceInputRef?: RefObject<HTMLInputElement | null>;
  onReplaceClick?: () => void;
  onFileChange?: (e: ChangeEvent<HTMLInputElement>) => void;
}

function getFormatIcon(fileName?: string, format?: string) {
  if (format) {
    const clean = format.startsWith('.')
      ? format.substring(1).toLowerCase()
      : format.toLowerCase();
    if (FORMAT_ICONS[clean]) return FORMAT_ICONS[clean];
  }
  if (fileName) {
    const dotIndex = fileName.lastIndexOf('.');
    if (dotIndex !== -1) {
      const ext = fileName.substring(dotIndex + 1).toLowerCase();
      if (FORMAT_ICONS[ext]) return FORMAT_ICONS[ext];
    }
  }
  return FileIcon;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DatasetFileCard({
  variant,
  fileName,
  fileSize,
  format,
  description,
  inputName,
  acceptString,
  replaceInputRef,
  onReplaceClick,
  onFileChange,
}: DatasetFileCardProps) {
  const iconComponent = getFormatIcon(fileName, format);

  if (variant === 'uploaded') {
    return (
      <div className="flex items-center justify-between border border-border bg-card rounded-xl p-4 shadow-xs animate-fade-in">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 bg-brand/10 text-brand rounded-lg">
            {createElement(iconComponent, { className: 'h-6 w-6' })}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{fileName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {description ||
                'File already uploaded and ready for anonymization'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/60 shrink-0">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Uploaded
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between border border-border bg-card rounded-xl p-4 shadow-sm animate-fade-in">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2.5 bg-brand/10 text-brand rounded-lg">
          {createElement(iconComponent, { className: 'h-6 w-6' })}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{fileName}</p>
          <p className="text-xs text-muted-foreground mt-0.5 font-mono">
            {description || formatFileSize(fileSize)}
          </p>
        </div>
      </div>

      <div>
        <input
          ref={replaceInputRef}
          type="file"
          name={inputName}
          onChange={onFileChange}
          accept={acceptString}
          className="hidden"
        />
        <button
          type="button"
          onClick={onReplaceClick}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors cursor-pointer border border-border"
          title="Replace file"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Replace file</span>
        </button>
      </div>
    </div>
  );
}
