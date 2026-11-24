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
