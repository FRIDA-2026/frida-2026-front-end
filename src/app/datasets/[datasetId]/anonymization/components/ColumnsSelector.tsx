'use client';

interface ColumnsSelectorProps {
  columns: string[];
  selectedColumns: string[];
  onToggleColumn: (column: string) => void;
  onToggleAllColumns: (selectAll: boolean) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
}

export default function ColumnsSelector({
  columns,
  selectedColumns,
  onToggleColumn,
  onToggleAllColumns,
  isLoading = false,
  errorMessage,
}: ColumnsSelectorProps) {
  const hasColumns = columns.length > 0;
  const isAllSelected = hasColumns && selectedColumns.length === columns.length;

  return (
    <section
      className={`flex flex-col rounded-2xl border p-6 gap-5 shadow-sm ${
        errorMessage
          ? 'border-destructive bg-destructive-bg'
          : 'border-input bg-card'
      }`}
    >
      <p className="font-semibold bg-muted rounded-t-2xl -mx-6 -mt-6 px-6 py-5 text-foreground">
        Columns for Anonymization{' '}
      </p>

      <div className="flex w-full justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Select the columns that should be included in the anonymization.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {!isLoading && hasColumns && (
          <label
            title="Select all"
            className={`flex items-center gap-3 cursor-pointer text-sm text-foreground p-3 rounded-md transition  ${
              isAllSelected
                ? 'bg-accent text-foreground'
                : 'bg-muted text-foreground hover:bg-accent'
            }`}
          >
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={(e) => onToggleAllColumns(e.target.checked)}
              className="accent-brand-accent"
            />{' '}
            Select all
          </label>
        )}

        {isLoading ? (
          <div className="flex items-center gap-3 py-4 text-sm text-muted-foreground">
            {/* SVG do Spinner usando classes do Tailwind */}
            <svg
              className="animate-spin h-5 w-5 text-brand-accent"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Reading file...
          </div>
        ) : hasColumns ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '0.75rem',
            }}
          >
            {columns.map((column) => {
              const checked = selectedColumns.includes(column);

              return (
                <label
                  key={column}
                  title={column}
                  className={`flex items-center gap-3 rounded-md px-3 py-3 text-sm transition cursor-pointer ${
                    checked
                      ? 'bg-accent text-foreground'
                      : 'bg-muted text-foreground hover:bg-accent'
                  }`}
                >
                  <input
                    type="checkbox"
                    title={column}
                    checked={checked}
                    onChange={() => onToggleColumn(column)}
                    className="accent-brand-accent"
                  />
                  <span className="truncate" title={column}>
                    {column}
                  </span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Upload a CSV file for the columns to appear here.
          </p>
        )}
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive">{errorMessage}</p>
      ) : null}
    </section>
  );
}
