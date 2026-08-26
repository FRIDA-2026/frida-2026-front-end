import type { LucideIcon } from 'lucide-react';
import {
  Database,
  FileArchive,
  FileJson,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import type { DatasetFormat } from '@/models/api/contracts';
import { FORMAT_LABELS } from '@/models/dataset/DatasetFormatOptions';

const FORMAT_CONFIG: Record<DatasetFormat, { Icon: LucideIcon }> = {
  csv: { Icon: FileText },
  xlsx: { Icon: FileSpreadsheet },
  json: { Icon: FileJson },
  parquet: { Icon: FileArchive },
  sqlite: { Icon: Database },
};

interface FormatBadgeProps {
  format: DatasetFormat;
}

export default function FormatBadge({ format }: FormatBadgeProps) {
  const { Icon } = FORMAT_CONFIG[format] ?? FORMAT_CONFIG.csv;
  const label = FORMAT_LABELS[format] ?? FORMAT_LABELS.csv;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
