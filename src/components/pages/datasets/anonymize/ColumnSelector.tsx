import { Dispatch, SetStateAction, useState } from 'react';
import ColumnSelectorItem from './ColumnSelectorItem';
import { ColumnSchema } from '@/models/api/contracts';

interface ColumnSelectorProps {
  columns: ColumnSchema[];
  selectedColumns: string[];
  setSelectedColumns: Dispatch<SetStateAction<string[]>>;
}

function SelectAllButton({
  columns,
  selectedColumns,
  setSelectedColumns,
}: ColumnSelectorProps) {
  const onlyColumnNames: string[] = columns.map((column) => column.name);

  function equalsIgnoreOrder(a: string[], b: string[]) {
    if (a.length !== b.length) return false;
    const uniqueB = new Set(b);
    return a.every((val) => uniqueB.has(val));
  }

  const areAllSelected = equalsIgnoreOrder(onlyColumnNames, selectedColumns);

  return (
    <button
      className={`text-sm px-3 py-2 border-2 rounded-lg
        hover:cursor-pointer transition-colors duration-200
        font-medium
        ${
          areAllSelected
            ? 'bg-brand border-brand text-card'
            : 'bg-card border-border'
        }
        `}
      onClick={() => {
        if (areAllSelected) {
          setSelectedColumns([]);
        } else {
          setSelectedColumns(onlyColumnNames);
        }
      }}
      type="button"
    >
      Select All
    </button>
  );
}

function PaginationButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className="size-8 shrink-0 inline-flex items-center
      justify-center border border-border bg-card text-sm
      font-medium rounded-lg cursor-pointer transition-all
      duration-200 enabled:hover:bg-muted
      disabled:bg-card
      disabled:text-muted-foreground/20
      disabled:cursor-not-allowed"
      type="button"
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

export default function ColumnSelector({
  columns,
  selectedColumns,
  setSelectedColumns,
}: ColumnSelectorProps) {
  const [startAt, setStartAt] = useState(0);

  const visibleColumns = columns.slice(startAt, startAt + 6);
  const maxPage = Math.ceil(columns.length / 6);
  const currentPage = startAt / 6 + 1;

  return (
    <div
      className="border border-border p-5 shadow-sm 
      rounded-md flex flex-col gap-6"
    >
      <div className="flex items-center">
        <SelectAllButton
          columns={columns}
          selectedColumns={selectedColumns}
          setSelectedColumns={setSelectedColumns}
        />

        <div
          className="ml-auto flex gap-3 items-center
          text-muted-foreground text-sm"
        >
          <PaginationButton
            label="<-"
            disabled={startAt <= 0}
            onClick={() => setStartAt(startAt - 6)}
          />

          <p>{`${currentPage} / ${maxPage}`}</p>
          <PaginationButton
            label="->"
            disabled={startAt + 6 >= columns.length}
            onClick={() => setStartAt(startAt + 6)}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 grid-rows-2 gap-3">
        {visibleColumns.map((column) => (
          <ColumnSelectorItem
            key={column.name}
            column={column}
            selected={selectedColumns.includes(column.name)}
            onClick={() => {
              if (!selectedColumns.includes(column.name)) {
                setSelectedColumns([...selectedColumns, column.name]);
              } else {
                setSelectedColumns((prev) =>
                  prev.filter((selected) => selected !== column.name),
                );
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}
