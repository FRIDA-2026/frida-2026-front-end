import { Dispatch, SetStateAction, useMemo, useState } from 'react';
import { Sparkle } from 'lucide-react';
import ColumnSelectorItem from './ColumnSelectorItem';
import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';
import ColumnDescriptionPopUp from './ColumnDescriptionPopUp';
import { PaginationButton } from '@/components/ui/buttons/PaginationButton';
import { useDatasetColumnSuggestions } from './useDatasetColumnSuggestions';

interface ColumnSelectorProps {
  datasetId: string;
  columns: ColumnStatResponse[];
  selectedColumns: string[];
  setSelectedColumns: Dispatch<SetStateAction<string[]>>;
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
  hasRecommendations,
  isLoading,
  onAskAI,
  onSelectRecommended,
}: {
  hasRecommendations: boolean;
  isLoading: boolean;
  onAskAI: () => void;
  onSelectRecommended: () => void;
}) {
  const label = isLoading
    ? 'Asking AI...'
    : hasRecommendations
      ? 'Select All Recommended'
      : 'Ask AI';

  return (
    <button
      className={`text-sm text-white px-3 py-2 rounded-lg
        hover:cursor-pointer transition-all duration-200
        hover:scale-105 font-medium inline-flex items-center gap-1.5
        disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100
        bg-linear-to-r ${
          hasRecommendations
            ? 'from-blue-400 to-blue-500'
            : 'from-blue-400 to-blue-800'
        }`}
      type="button"
      disabled={isLoading}
      aria-busy={isLoading}
      onClick={hasRecommendations ? onSelectRecommended : onAskAI}
    >
      {label}
      <Sparkle
        className={`size-4 fill-blue-400 text-blue-400 ${
          isLoading ? 'animate-pulse' : ''
        }`}
      />
    </button>
  );
}

export default function ColumnSelector({
  datasetId,
  columns,
  selectedColumns,
  setSelectedColumns,
}: ColumnSelectorProps) {
  const [startAt, setStartAt] = useState(0);
  const [isPopUpOpen, setIsPopUpOpen] = useState<boolean>(false);

  const { suggestions, status, request } =
    useDatasetColumnSuggestions(datasetId);

  const safeStartAt = startAt < columns.length ? startAt : 0;
  const visibleColumns = columns.slice(safeStartAt, safeStartAt + 6);
  const maxPage = Math.ceil(columns.length / 6);
  const currentPage = safeStartAt / 6 + 1;

  const recommendedColumns = useMemo(() => {
    const availableColumns = new Set(columns.map((column) => column.name));
    return suggestions
      .filter(
        (suggestion) =>
          suggestion.should_anonymize &&
          availableColumns.has(suggestion.column_name),
      )
      .map((suggestion) => suggestion.column_name);
  }, [columns, suggestions]);

  const recommendedColumnSet = useMemo(
    () => new Set(recommendedColumns),
    [recommendedColumns],
  );

  return (
    <div
      className="border border-border p-5 shadow-sm 
      rounded-md flex flex-col gap-6"
    >
      {isPopUpOpen && (
        <ColumnDescriptionPopUp
          columns={columns}
          closeAction={() => setIsPopUpOpen(false)}
          action={(columnDescriptions) => {
            setIsPopUpOpen(false);
            void request(columnDescriptions);
          }}
        />
      )}

      <div className="flex items-center">
        <div className="flex gap-2">
          <SelectAllButton
            columns={columns}
            selectedColumns={selectedColumns}
            setSelectedColumns={setSelectedColumns}
          />

          <AskAIButton
            hasRecommendations={recommendedColumns.length > 0}
            isLoading={status === 'loading'}
            onAskAI={() => setIsPopUpOpen(true)}
            onSelectRecommended={() => setSelectedColumns(recommendedColumns)}
          />
        </div>

        <div
          className="ml-auto flex gap-3 items-center
          text-muted-foreground text-sm"
        >
          <PaginationButton
            label="<-"
            disabled={safeStartAt <= 0}
            onClick={() => setStartAt(safeStartAt - 6)}
          />

          <p>{`${currentPage} / ${maxPage}`}</p>
          <PaginationButton
            label="->"
            disabled={safeStartAt + 6 >= columns.length}
            onClick={() => setStartAt(safeStartAt + 6)}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 grid-rows-2 gap-3">
        {visibleColumns.map((column) => (
          <ColumnSelectorItem
            key={column.name}
            column={column}
            selected={selectedColumns.includes(column.name)}
            suggested={recommendedColumnSet.has(column.name)}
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
