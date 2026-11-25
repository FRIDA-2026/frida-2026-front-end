'use client';

import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';
import { ItemHeader, MetadataRow } from './ColumnSelectorItem';
import { FormSection, FormTextarea } from '@/components/ui/form';
import { Button } from '@/components/ui/shadcn/button';
import { X } from 'lucide-react';
import {
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { ColumnDescription } from '@/models/anonymization/ColumnDescription';
import { PaginationButton } from '@/components/ui/buttons/PaginationButton';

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

    if (column_description.trim().length === 0) {
      setColumnDescriptions((prev) =>
        prev.filter((cd) => cd.column_name !== column.name),
      );
    } else {
      setColumnDescriptions((prev) =>
        prev.some((cd) => cd.column_name === column.name)
          ? prev.map((cd) =>
              cd.column_name === column.name
                ? { ...cd, column_description }
                : cd,
            )
          : [...prev, { column_name: column.name, column_description }],
      );
    }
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
        name={`description-${column.name.trim().replace(/\s+/g, '_')}`}
        label={`Description for ${column.name}`}
        value={value}
        placeholder="Briefly describe the column's contents."
        onChange={handleChange}
      />
    </div>
  );
}

function ColumnsNotDescribedConfirmationPopUp({
  columnsWithMissingDescriptions,
  dialogRef,
  action,
}: {
  columnsWithMissingDescriptions: number;
  dialogRef: RefObject<HTMLDialogElement | null>;
  action: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const warningLabel: string =
    columnsWithMissingDescriptions === 1
      ? 'There is still 1 column with missing description.'
      : `There are still ${columnsWithMissingDescriptions} columns with missing descriptions.`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="m-auto bg-transparent backdrop:bg-black/40"
    >
      <FormSection className="animate-fade-up">
        <div className="flex flex-col gap-2 items-center">
          <p id={descriptionId}>{warningLabel}</p>
          <p id={titleId} className="font-medium">
            Proceed anyways?
          </p>
        </div>
        <div className="flex gap-5">
          <Button
            className="w-full"
            type="button"
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </Button>
          <Button
            className="w-full bg-muted-foreground hover:bg-ring"
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              action();
            }}
          >
            Confirm
          </Button>
        </div>
      </FormSection>
    </dialog>
  );
}

export default function ColumnDescriptionPopUp({
  columns,
  closeAction,
  action,
}: {
  columns: ColumnStatResponse[];
  closeAction: () => void;
  action: (columnDescriptions: ColumnDescription[]) => void;
}) {
  const [startAt, setStartAt] = useState(0);

  const visibleColumns = columns.slice(startAt, startAt + 3);
  const maxPage = Math.ceil(columns.length / 3);
  const currentPage = startAt / 3 + 1;

  const [columnDescriptions, setColumnDescriptions] = useState<
    ColumnDescription[]
  >([]);

  const columnsWithMissingDescriptions =
    columns.length - columnDescriptions.length;

  const titleId = useId();
  const descriptionId = useId();
  const editorDialogRef = useRef<HTMLDialogElement>(null);
  const confirmationDialogRef = useRef<HTMLDialogElement>(null);
  const isMountedRef = useRef(false);

  useEffect(() => {
    const dialog = editorDialogRef.current;
    if (!dialog) return;

    isMountedRef.current = true;
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      isMountedRef.current = false;
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  function handleRequestClose() {
    const dialog = editorDialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      closeAction();
    }
  }

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <>
      <dialog
        ref={editorDialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={(event) => {
          if (
            !isMountedRef.current ||
            event.target !== event.currentTarget ||
            event.currentTarget.open
          ) {
            return;
          }
          closeAction();
        }}
        className="m-auto bg-transparent backdrop:bg-black/20"
      >
        <FormSection className="animate-fade-up">
          <div className="flex pb-3 gap-10 border-b-2">
            <div>
              <p id={titleId} className="font-medium">
                Column Description
              </p>
              <p id={descriptionId} className="text-sm text-muted-foreground">
                Provide a brief description about the contents of the columns.
                This step is OPTIONAL.
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              aria-label="close"
              onClick={handleRequestClose}
            >
              <X className="hover:cursor-pointer ml-auto" />
            </Button>
          </div>

          <div className="h-128 flex flex-col gap-5 p-2 overflow-y-scroll">
            {visibleColumns.map((column) => (
              <ColumnDescriptionPopUpItem
                key={column.name}
                column={column}
                value={
                  columnDescriptions.find(
                    (cd) => cd.column_name === column.name,
                  )?.column_description ?? ''
                }
                setColumnDescriptions={setColumnDescriptions}
              />
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <Button
              className="w-full"
              type="button"
              onClick={(event) => {
                if (columnsWithMissingDescriptions === 0) {
                  action(columnDescriptions);
                  return;
                }

                event.currentTarget.focus();
                confirmationDialogRef.current?.showModal();
              }}
            >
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
      </dialog>

      <ColumnsNotDescribedConfirmationPopUp
        columnsWithMissingDescriptions={columnsWithMissingDescriptions}
        dialogRef={confirmationDialogRef}
        action={() => action(columnDescriptions)}
      />
    </>,
    document.body,
  );
}
