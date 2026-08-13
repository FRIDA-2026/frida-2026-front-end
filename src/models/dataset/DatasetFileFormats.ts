export const FileFormat = {
  CSV: 'csv',
  PARQUET: 'parquet',
} as const;

export type FileFormat = (typeof FileFormat)[keyof typeof FileFormat];
