import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';

function MetadataRow({
  metadata,
  value,
}: {
  metadata: string;
  value: string;
  selected: boolean;
}) {
  return (
    <div className="flex text-sm">
      <p className="text-muted-foreground">{metadata}</p>
      <p className="ml-auto">{value}</p>
    </div>
  );
}

// TODO: use css classes!
function ColumnDTypeTag({
  dataType,
  className,
}: {
  dataType: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-full px-3 py-1 text-xs font-medium
      ${
        dataType === 'numeric'
          ? 'bg-blue-300 text-blue-950'
          : 'bg-amber-200 text-amber-700 '
      }
      ${className && `${className}`}`}
    >
      <p>{dataType}</p>
    </div>
  );
}

function ItemHeader({
  columnName,
  dataType,
}: {
  selected: boolean;
  columnName: string;
  dataType: string;
}) {
  return (
    <div className="flex min-w-0">
      <p className="font-bold max-w-[8ch] truncate">{columnName}</p>

      <ColumnDTypeTag dataType={dataType} className="ml-auto" />
    </div>
  );
}

export default function ColumnSelectorItem({
  column,
  selected,
  onClick,
}: {
  selected: boolean;
  onClick: () => void;
  column: ColumnStatResponse;
}) {
  const item = (
    <button
      type="button"
      onClick={onClick}
      className={`flex border-2
      w-full rounded-md px-4 py-3 gap-5
      hover:cursor-pointer transition-all duration-200
      ${selected ? 'bg-brand/20 border-brand/20' : 'bg-card border-border'}
      `}
    >
      <div className="flex flex-col gap-2 w-full">
        <ItemHeader
          selected={selected}
          columnName={column.name}
          dataType={column.dtype}
        />

        <div className="flex flex-col gap-1">
          <MetadataRow
            metadata="Null"
            value={String(column.null_count)}
            selected={selected}
          />

          {column.dtype === 'categorical' && (
            <MetadataRow
              metadata="Unique"
              value={String(column.unique)}
              selected={selected}
            />
          )}

          {column.dtype === 'numeric' && (
            <MetadataRow
              metadata="Min-Max"
              value={`${column.min_value} - ${column.max_value}`}
              selected={selected}
            />
          )}
        </div>
      </div>
    </button>
  );

  if (column.name.length > 8) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{item}</TooltipTrigger>
        <TooltipContent>{column.name}</TooltipContent>
      </Tooltip>
    );
  }

  return item;
}
