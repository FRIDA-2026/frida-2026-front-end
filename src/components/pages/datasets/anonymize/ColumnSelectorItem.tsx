function MetadataRow({
  metadata,
  value,
  selected,
}: {
  metadata: string;
  value: string;
  selected: boolean;
}) {
  return (
    <div className="flex text-sm">
      <p className={`text-muted-foreground ${selected && 'text-slate-300'}`}>
        {metadata}
      </p>
      <p className={`ml-auto ${selected && 'text-white'}`}>{value}</p>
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

// TODO: cutoff long names
// TODO: tooltip for long names that have been cutoff
function ItemHeader({ selected }: { selected: boolean }) {
  return (
    <div className="flex">
      <p
        className={`font-bold 
        ${selected && 'text-white'}
        `}
      >
        MAP
      </p>

      <ColumnDTypeTag dataType="numeric" className="ml-auto" />
    </div>
  );
}

// TODO: use column interface!
// TODO: onClick visual state and function!
export default function ColumnSelectorItem({
  selected,
}: {
  selected: boolean;
}) {
  return (
    <div
      className={`flex border 
      w-60 rounded-md px-4 py-3 gap-5
      hover:cursor-pointer 
      ${
        selected
          ? 'bg-brand-accent border-brand-accent'
          : 'bg-card border-border'
      }
      `}
    >
      <div className="-my-3 -ml-4 flex px-3 shrink-0 items-center justify-center rounded-l-md bg-brand-accent">
        <input type="checkbox" className="accent-accent" />
      </div>
      <div className="flex flex-col gap-2 w-full">
        <ItemHeader selected={selected} />

        <div className="flex flex-col gap-1">
          <MetadataRow metadata="Count" value="67" selected={selected} />
          <MetadataRow metadata="Unique" value="310" selected={selected} />
        </div>
      </div>
    </div>
  );
}
