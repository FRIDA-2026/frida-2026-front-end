export type ColumnDtype = 'numeric' | 'categorical' | 'datetime';

export interface ColumnStatResponse {
  name: string;
  dtype: ColumnDtype;
  count: number;
  unique: number;
  null_count: number;
  top_values: Array<{ value: unknown; count: number }>;
  min_value: number | null;
  max_value: number | null;
  mean: number | null;
}

export interface DatasetPreviewResponse {
  total_rows: number;
  total_columns: number;
  preview_rows: Array<Record<string, unknown>>;
  columns: ColumnStatResponse[];
}
