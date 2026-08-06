'use client';

import { useEffect, useState } from 'react';

type ColumnStat = {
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

type PreviewData = {
  total_rows: number;
  total_columns: number;
  preview_rows: Record<string, unknown>[];
  columns: ColumnStat[];
};

export default function DatasetPreview({ datasetId }: { datasetId: number }) {
  const [data, setData] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [colPage, setColPage] = useState(0);
  const COLUMNS_PER_PAGE = 6;

  useEffect(() => {
    let cancelled = false;

    const fetchPreview = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/datasets/${datasetId}/preview`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(
            (body as { error?: string }).error || 'Failed to load preview.',
          );
        }
        const d = (await res.json()) as PreviewData;
        if (!cancelled) setData(d);
      } catch (e: unknown) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPreview();

    return () => {
      cancelled = true;
    };
  }, [datasetId]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-6 w-48 bg-neutral-200 rounded" />
        <div className="h-40 bg-neutral-100 rounded-lg" />
      </div>
    );
  }

  if (error) {
    // DatasetPreview only renders when the dataset status is PROCESSED, so a
    // backend "has not been processed" error means the file itself is missing
    // (e.g. seeded fixtures without a canonical file).
    const message = error.includes('has not been processed')
      ? 'The dataset file is not available. It may have been deleted or corrupted.'
      : error;

    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
        {message}
      </div>
    );
  }

  if (!data) return null;

  const columns = data.columns;
  const numericCols = columns.filter((c) => c.dtype === 'numeric');
  const catCols = columns.filter((c) => c.dtype === 'categorical');

  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Rows" value={data.total_rows.toLocaleString()} />
        <StatCard label="Columns" value={String(data.total_columns)} />
        <StatCard label="Numeric" value={String(numericCols.length)} />
        <StatCard label="Categorical" value={String(catCols.length)} />
      </div>

      {/* Preview Table */}
      {data.preview_rows.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold mb-3">Data Preview</h3>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                    #
                  </th>
                  {columns.map((col) => (
                    <th
                      key={col.name}
                      className="px-3 py-2 text-left font-medium text-muted-foreground"
                    >
                      {col.name}
                      <span className="ml-1 text-xs font-normal text-muted-foreground/60">
                        ({col.dtype === 'numeric' ? '#' : 'A'})
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.preview_rows.map((row, i) => (
                  <tr
                    key={i}
                    className="border-t border-border hover:bg-muted/50"
                  >
                    <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                    {columns.map((col) => (
                      <td
                        key={col.name}
                        className="px-3 py-2 max-w-48 truncate"
                        title={String(row[col.name] ?? '')}
                      >
                        {row[col.name] != null ? (
                          String(row[col.name])
                        ) : (
                          <span className="text-muted-foreground italic">
                            null
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Showing first {data.preview_rows.length} of{' '}
            {data.total_rows.toLocaleString()} rows
          </p>
        </section>
      )}

      {/* Column Statistics */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Column Statistics</h3>
          <ColumnPagination
            current={colPage}
            total={Math.ceil(columns.length / COLUMNS_PER_PAGE)}
            onPrev={() => setColPage((p) => Math.max(0, p - 1))}
            onNext={() =>
              setColPage((p) =>
                Math.min(
                  Math.ceil(columns.length / COLUMNS_PER_PAGE) - 1,
                  p + 1,
                ),
              )
            }
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {columns
            .slice(colPage * COLUMNS_PER_PAGE, (colPage + 1) * COLUMNS_PER_PAGE)
            .map((col) => (
              <div
                key={col.name}
                className="rounded-lg border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate" title={col.name}>
                    {col.name}
                  </span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                      col.dtype === 'numeric'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {col.dtype === 'numeric' ? 'numeric' : 'categorical'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <span className="text-muted-foreground">Count</span>
                  <span>{col.count.toLocaleString()}</span>
                  <span className="text-muted-foreground">Unique</span>
                  <span>{col.unique.toLocaleString()}</span>
                  {col.null_count > 0 && (
                    <>
                      <span className="text-muted-foreground">Null</span>
                      <span>{col.null_count}</span>
                    </>
                  )}
                </div>

                {col.dtype === 'numeric' && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm pt-1 border-t border-border">
                    <span className="text-muted-foreground">Min</span>
                    <span className="font-mono">
                      {formatNum(col.min_value)}
                    </span>
                    <span className="text-muted-foreground">Max</span>
                    <span className="font-mono">
                      {formatNum(col.max_value)}
                    </span>
                    <span className="text-muted-foreground">Mean</span>
                    <span className="font-mono">{formatNum(col.mean)}</span>
                  </div>
                )}

                {col.top_values.length > 0 && (
                  <div className="pt-1 border-t border-border">
                    <span className="text-xs text-muted-foreground">
                      Top values
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {col.top_values.slice(0, 3).map((tv, i) => (
                        <div key={i} className="flex justify-between text-xs">
                          <span
                            className="truncate max-w-[70%]"
                            title={tv.value}
                          >
                            {tv.value || '(empty)'}
                          </span>
                          <span className="text-muted-foreground">
                            {tv.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 text-center">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function formatNum(n: number | null): string {
  if (n === null || n === undefined) return '—';
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toFixed(2);
}

function ColumnPagination({
  current,
  total,
  onPrev,
  onNext,
}: {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (total <= 1) return null;

  return (
    <div className="flex items-center gap-2 text-sm">
      <button
        onClick={onPrev}
        disabled={current === 0}
        className="px-2 py-1 rounded border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      >
        ←
      </button>
      <span className="text-muted-foreground">
        {current + 1} / {total}
      </span>
      <button
        onClick={onNext}
        disabled={current >= total - 1}
        className="px-2 py-1 rounded border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      >
        →
      </button>
    </div>
  );
}
