export type ColumnStat = {
  name: string;
  dtype: 'numeric' | 'categorical';
  count: number;
  unique: number;
  null_count: number;
  top_values: { value: string; count: number }[];
  min_value: number | null;
  max_value: number | null;
  mean: number | null;
};

export type PreviewData = {
  total_rows: number;
  total_columns: number;
  preview_rows: Record<string, unknown>[];
  columns: ColumnStat[];
};
