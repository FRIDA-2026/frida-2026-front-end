import type { LucideIcon } from 'lucide-react';
import {
  Database,
  FileArchive,
  FileJson,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import type { DatasetFormat } from '@/models/api/contracts';

const FORMAT_CONFIG: Record<
  DatasetFormat,
  { label: string; Icon: LucideIcon }
> = {
  csv: { label: 'CSV', Icon: FileText },
  xlsx: { label: 'Excel', Icon: FileSpreadsheet },
  json: { label: 'JSON', Icon: FileJson },
  parquet: { label: 'Parquet', Icon: FileArchive },
  sqlite: { label: 'SQLite', Icon: Database },
};

interface FormatBadgeProps {
  format: DatasetFormat;
}

export default function FormatBadge({ format }: FormatBadgeProps) {
  const { label, Icon } = FORMAT_CONFIG[format] ?? FORMAT_CONFIG.csv;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
