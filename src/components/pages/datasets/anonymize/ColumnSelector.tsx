import { Dispatch, SetStateAction, useState } from 'react';
import { Sparkle } from 'lucide-react';
import ColumnSelectorItem from './ColumnSelectorItem';
import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';
import { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';
import { getSuggestedColumnsRequest } from '@/services/dataset/getSuggestedColumnsService';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';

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
  datasetId,
  suggestions,
  setSuggestions,
  setSelectedColumns,
  columnsWereSuggested,
  setColumnsWereSuggested,
}: Pick<
  ColumnSelectorProps,
  | 'datasetId'
  | 'suggestions'
  | 'setSuggestions'
  | 'setSelectedColumns'
  | 'columnsWereSuggested'
  | 'setColumnsWereSuggested'
>) {
  const toast = useToast();
  async function getSuggestions() {
    try {
      const suggestions = await getSuggestedColumnsRequest(datasetId);
      setSuggestions(suggestions);
      setColumnsWereSuggested(true);
    } catch (e) {
      if (e instanceof Error) {
        toast.error(e.message);
      }
    }
  }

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
          : getSuggestions
      }
    >
      {columnsWereSuggested ? 'Select All Recommended' : 'Ask AI'}
      <Sparkle className="size-4 fill-blue-400 text-blue-400" />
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

  return (
    <div
      className="border border-border p-5 shadow-sm 
      rounded-md flex flex-col gap-6"
    >
      <div className="flex items-center">
        <div className="flex gap-2">
          <SelectAllButton
            columns={columns}
            selectedColumns={selectedColumns}
            setSelectedColumns={setSelectedColumns}
          />

          <AskAIButton
            datasetId={datasetId}
            suggestions={suggestions}
            setSuggestions={setSuggestions}
            columnsWereSuggested={columnsWereSuggested}
            setColumnsWereSuggested={setColumnsWereSuggested}
            setSelectedColumns={setSelectedColumns}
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
              suggestions.length > 0 &&
              suggestions.filter(
                (suggestion) => column.name === suggestion.column_name,
              )[0].should_anonymize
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
