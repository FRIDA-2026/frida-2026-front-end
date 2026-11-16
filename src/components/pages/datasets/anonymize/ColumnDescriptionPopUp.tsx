'use client';

import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';
import { ItemHeader, MetadataRow } from './ColumnSelectorItem';
import { FormSection, FormTextarea } from '@/components/ui/form';
import { Button } from '@/components/ui/shadcn/button';
import { X } from 'lucide-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { PaginationButton } from './ColumnSelector';

interface ColumnDescription {
  column_name: string;
  column_description: string;
}

function ColumnDescriptionPopUpItem({
  column,
  setColumnDescriptions,
  value,
}: {
  column: ColumnStatResponse;
  setColumnDescriptions: Dispatch<SetStateAction<ColumnDescription[]>>;
  value: string;
}) {
  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const column_description = e.target.value;
    setColumnDescriptions((prev) =>
      prev.some((cd) => cd.column_name === column.name)
        ? prev.map((cd) =>
            cd.column_name === column.name ? { ...cd, column_description } : cd,
          )
        : [...prev, { column_name: column.name, column_description }],
    );
  }

  return (
    <div
      className="flex border-2 flex-col
      w-full rounded-md px-4 py-3 gap-3
      bg-card border-border"
    >
      <ItemHeader
        columnName={column.name}
        dataType={column.dtype}
        selected={false}
      />

      <div className="flex flex-col gap-2 w-full">
        <div className="flex flex-col gap-1">
          <MetadataRow
            metadata="Null"
            value={String(column.null_count)}
            selected={false}
          />

          {column.dtype === 'categorical' && (
            <MetadataRow
              metadata="Unique"
              value={String(column.unique)}
              selected={false}
            />
          )}

          {column.dtype === 'numeric' && (
            <MetadataRow
              metadata="Min-Max"
              value={`${column.min_value} - ${column.max_value}`}
              selected={false}
            />
          )}
        </div>
      </div>
      <FormTextarea
        name="description"
        label="Description"
        value={value}
        placeholder="Briefly describe the column's contents."
        onChange={handleChange}
      />
    </div>
  );
}

export default function ColumnDescriptionPopUp({
  columns,
  closeAction,
  isOpen,
  action,
}: {
  columns: ColumnStatResponse[];
  closeAction: () => void;
  action: () => void;
  isOpen: boolean;
}) {
  const [startAt, setStartAt] = useState(0);

  const visibleColumns = columns.slice(startAt, startAt + 3);
  const maxPage = Math.ceil(columns.length / 3);
  const currentPage = startAt / 3 + 1;

  const [columnDescriptions, setColumnDescriptions] = useState<
    ColumnDescription[]
  >([]);
  console.log(columnDescriptions);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/20 animate-in fade-in duration-300" />
      <FormSection className="animate-fade-up">
        <div className="flex pb-3 gap-10 border-b-2">
          <div>
            <p className="font-medium">Column Description</p>
            <p className="text-sm text-muted-foreground">
              Provide a brief description about the contents of the columns.
              This step is OPTIONAL.
            </p>
          </div>

          <X onClick={closeAction} className="hover:cursor-pointer ml-auto" />
        </div>

        <div className="h-128 flex flex-col gap-5 p-2 overflow-y-scroll">
          {visibleColumns.map((column) => (
            <ColumnDescriptionPopUpItem
              key={column.name}
              column={column}
              value={
                columnDescriptions.find((cd) => cd.column_name === column.name)
                  ?.column_description ?? ''
              }
              setColumnDescriptions={setColumnDescriptions}
            />
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <Button className="w-full" type="button" onClick={action}>
            Confirm
          </Button>

          <div
            className="justify-center flex gap-3 items-center
            text-muted-foreground text-sm"
          >
            <PaginationButton
              label="<-"
              disabled={startAt <= 0}
              onClick={() => setStartAt(startAt - 3)}
            />

            <p>{`${currentPage} / ${maxPage}`}</p>
            <PaginationButton
              label="->"
              disabled={startAt + 3 >= columns.length}
              onClick={() => setStartAt(startAt + 3)}
            />
          </div>
        </div>
      </FormSection>
    </div>
  );
}
