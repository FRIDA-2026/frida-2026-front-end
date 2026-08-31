import type { DatasetFormat } from '@/models/api/contracts';

export const FORMAT_LABELS: Record<DatasetFormat, string> = {
  csv: 'CSV',
  xlsx: 'Excel',
  json: 'JSON',
  parquet: 'Parquet',
  sqlite: 'SQLite',
};

export const FORMAT_EXTENSIONS: Record<string, string[]> = {
  csv: ['.csv', '.tsv'],
  xlsx: ['.xlsx', '.xlsm'],
  xls: ['.xls'],
  json: ['.json'],
  parquet: ['.parquet'],
  sqlite: ['.sqlite', '.db', '.sqlite3'],
};

export const FILE_FORMAT_OPTIONS: { value: string; label: string }[] =
  Object.entries(FORMAT_LABELS).map(([value, label]) => ({
    value,
    label,
  }));
