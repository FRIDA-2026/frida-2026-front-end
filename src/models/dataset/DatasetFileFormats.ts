export const FileFormat = {
  CSV: 'csv',
  PARQUET: 'parquet',
  JSON: 'json',
  EXCEL: 'excel',
  SQLITE: 'sqlite',
} as const;

export type FileFormat = (typeof FileFormat)[keyof typeof FileFormat];
