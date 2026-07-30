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

function inferDtype(values: unknown[]): 'numeric' | 'categorical' {
  const nonNull = values.filter(
    (v) => v !== null && v !== undefined && v !== '',
  );
  if (nonNull.length === 0) return 'categorical';
  const allNumeric = nonNull.every((v) => {
    if (typeof v === 'number') return !Number.isNaN(v);
    if (typeof v === 'string') return !Number.isNaN(Number(v));
    return false;
  });
  return allNumeric ? 'numeric' : 'categorical';
}

export function buildColumns(
  headers: string[],
  rows: Record<string, unknown>[],
): ColumnStat[] {
  return headers.map((name) => {
    const values = rows.map((r) => r[name]);
    const nonNull = values.filter(
      (v) => v !== null && v !== undefined && v !== '',
    );
    const dtype = inferDtype(values);
    const uniqueSet = new Set(nonNull.map(String));
    const valueCounts: Record<string, number> = {};
    nonNull.forEach((v) => {
      const s = String(v);
      valueCounts[s] = (valueCounts[s] || 0) + 1;
    });
    const topValues = Object.entries(valueCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([value, count]) => ({ value, count }));

    const nums = nonNull.map(Number).filter((n) => !Number.isNaN(n));
    const min_value = nums.length ? Math.min(...nums) : null;
    const max_value = nums.length ? Math.max(...nums) : null;
    const mean = nums.length
      ? nums.reduce((a, b) => a + b, 0) / nums.length
      : null;

    return {
      name,
      dtype,
      count: rows.length,
      unique: uniqueSet.size,
      null_count: rows.length - nonNull.length,
      top_values: topValues,
      min_value: dtype === 'numeric' ? min_value : null,
      max_value: dtype === 'numeric' ? max_value : null,
      mean: dtype === 'numeric' ? mean : null,
    };
  });
}
