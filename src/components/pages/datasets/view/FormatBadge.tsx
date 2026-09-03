import type { DatasetFormat } from '@/models/api/contracts';
import {
  FORMAT_LABELS,
  FORMAT_ICONS,
} from '@/models/dataset/DatasetFormatOptions';
import { File as FileIcon } from 'lucide-react';

interface FormatBadgeProps {
  format: DatasetFormat;
}

export default function FormatBadge({ format }: FormatBadgeProps) {
  const Icon = FORMAT_ICONS[format] ?? FileIcon;
  const label = FORMAT_LABELS[format] ?? FORMAT_LABELS.csv;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
