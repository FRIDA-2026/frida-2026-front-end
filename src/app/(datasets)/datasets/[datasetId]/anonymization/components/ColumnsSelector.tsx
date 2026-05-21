'use client'

interface ColumnsSelectorProps {
  columns: string[];
  selectedColumns: string[];
  onToggleColumn: (column: string) => void;
  errorMessage?: string | null;
}

export default function ColumnsSelector({
  columns,
  selectedColumns,
  onToggleColumn,
  errorMessage,
}: ColumnsSelectorProps) {
  const hasColumns = columns.length > 0;

  return (
    <section
      className={`flex flex-col rounded-2xl border p-6 gap-5 shadow-sm ${
        errorMessage ? "border-red-500 bg-red-50" : "border-slate-400 bg-white"
      }`}
    >
      <p className="font-semibold bg-slate-100 rounded-t-2xl -mx-6 -mt-6 px-6 py-5 text-slate-900">
        Columns for Anonymization {' '} </p>

      <p className="text-sm text-slate-600">
        Select the columns that should be included in the anonymization.
      </p>

      {hasColumns ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "0.75rem",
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
                    ? "bg-slate-200 text-slate-900"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <input
                  type="checkbox"
                  title={column}
                  checked={checked}
                  onChange={() => onToggleColumn(column)}
                  className="accent-[#1e6eb4]"
                />
                <span className="truncate" title={column}>
                  {column}
                </span>
              </label>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          Upload a CSV file for the columns to appear here.
        </p>
      )}

      {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
    </section>
  );
}
