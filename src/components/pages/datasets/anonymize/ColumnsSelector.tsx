'use client';

interface ColumnsSelectorProps {
  columns: string[];
  selectedColumns: string[];
  onToggleColumn: (column: string) => void;
  onToggleAllColumns: (selectAll: boolean) => void;
  errorMessage?: string | null;
}

export default function ColumnsSelector({
  columns,
  selectedColumns,
  onToggleColumn,
  onToggleAllColumns,
  errorMessage,
}: ColumnsSelectorProps) {
  const isAllSelected = selectedColumns.length === columns.length;

  return (
    <section
      className={`flex flex-col rounded-2xl gap-5 ${
        errorMessage
          ? 'border-destructive bg-destructive-bg'
          : 'border-input bg-card'
      }`}
    >
      <div className="flex flex-col gap-1">
        <p className="font-medium text-foreground">Columns</p>
        <p className="text-sm text-muted-foreground">
          Select the columns that should be included in the anonymization
          process.
        </p>
      </div>

      <div className="flex flex-col border border-border shadow-sm p-4 rounded-md gap-3">
        <label
          title="Select all"
          className={`flex items-center gap-3 cursor-pointer text-sm text-foreground p-3 mb-3 rounded-md transition  ${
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
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive">{errorMessage}</p>
      ) : null}
    </section>
  );
}
