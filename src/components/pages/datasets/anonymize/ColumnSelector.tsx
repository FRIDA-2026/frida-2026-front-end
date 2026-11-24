import { Dispatch, SetStateAction, useState } from 'react';
import { Sparkle } from 'lucide-react';
import ColumnSelectorItem from './ColumnSelectorItem';
import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';
import { ColumnDescription } from '@/models/anonymization/ColumnDescription';
import { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { handleGetSuggestedColumns } from '@/actions/datasets/handleGetSuggestedColumns';
import ColumnDescriptionPopUp from './ColumnDescriptionPopUp';

interface ColumnSelectorProps {
  datasetId: string;
  columns: ColumnStatResponse[];
  selectedColumns: string[];
  setSelectedColumns: Dispatch<SetStateAction<string[]>>;
  suggestions: ColumnSuggestion[];
  setSuggestions: Dispatch<SetStateAction<ColumnSuggestion[]>>;
  columnsWereSuggested: boolean;
  setColumnsWereSuggested: Dispatch<SetStateAction<boolean>>;
}

function SelectAllButton({
  columns,
  selectedColumns,
  setSelectedColumns,
}: Pick<
  ColumnSelectorProps,
  'columns' | 'selectedColumns' | 'setSelectedColumns'
>) {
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
        hover:cursor-pointer transition-all duration-200
        hover:scale-105 font-medium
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

function AskAIButton({
  suggestions,
  setSelectedColumns,
  columnsWereSuggested,
  setIsPopUpOpen,
}: Pick<
  ColumnSelectorProps,
  'suggestions' | 'setSelectedColumns' | 'columnsWereSuggested'
> & { setIsPopUpOpen: Dispatch<SetStateAction<boolean>> }) {
  function selectAllSuggested(suggestions: ColumnSuggestion[]) {
    setSelectedColumns(
      suggestions
        .filter((suggestion) => suggestion.should_anonymize)
        .map((suggestion) => suggestion.column_name),
    );
  }

  return (
    <button
      className={`text-sm text-white px-3 py-2  rounded-lg
        hover:cursor-pointer transition-all duration-200
        hover:scale-105 font-medium inline-flex items-center gap-1.5
        bg-linear-to-r ${
          columnsWereSuggested
            ? 'from-blue-400 to-blue-500'
            : 'from-blue-400 to-blue-800'
        }`}
      type="button"
      onClick={
        columnsWereSuggested
          ? () => selectAllSuggested(suggestions)
          : () => setIsPopUpOpen(true)
      }
    >
      {columnsWereSuggested ? 'Select All Recommended' : 'Ask AI'}
      <Sparkle className="size-4 fill-blue-400 text-blue-400" />
    </button>
  );
}

export function PaginationButton({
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
  datasetId,
  columns,
  selectedColumns,
  setSelectedColumns,
  suggestions,
  setSuggestions,
  columnsWereSuggested,
  setColumnsWereSuggested,
}: ColumnSelectorProps) {
  const [startAt, setStartAt] = useState(0);

  const visibleColumns = columns.slice(startAt, startAt + 6);
  const maxPage = Math.ceil(columns.length / 6);
  const currentPage = startAt / 6 + 1;

  const [isPopUpOpen, setIsPopUpOpen] = useState<boolean>(false);

  const toast = useToast();
  async function getSuggestions(columnDescriptions: ColumnDescription[]) {
    const state = await handleGetSuggestedColumns(
      datasetId,
      columnDescriptions,
    );
    if (state.type === 'success') {
      setSuggestions(state.content);
      setColumnsWereSuggested(true);
    } else {
      toast.error(state.error);
    }
  }

  return (
    <div
      className="border border-border p-5 shadow-sm 
      rounded-md flex flex-col gap-6"
    >
      <ColumnDescriptionPopUp
        columns={columns}
        isOpen={isPopUpOpen}
        closeAction={() => setIsPopUpOpen(false)}
        action={(columnDescriptions) => {
          setIsPopUpOpen(false);
          getSuggestions(columnDescriptions);
        }}
      />

      <div className="flex items-center">
        <div className="flex gap-2">
          <SelectAllButton
            columns={columns}
            selectedColumns={selectedColumns}
            setSelectedColumns={setSelectedColumns}
          />

          <AskAIButton
            suggestions={suggestions}
            columnsWereSuggested={columnsWereSuggested}
            setSelectedColumns={setSelectedColumns}
            setIsPopUpOpen={setIsPopUpOpen}
          />
        </div>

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
            suggested={
              suggestions.find((s) => s.column_name === column.name)
                ?.should_anonymize ?? false
            }
            onClick={() => {
              setSelectedColumns((prev) =>
                prev.includes(column.name)
                  ? prev.filter((selected) => selected !== column.name)
                  : [...prev, column.name],
              );
            }}
          />
        ))}
      </div>
    </div>
  );
}
