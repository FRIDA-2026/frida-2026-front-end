type Props = {
  disabled: boolean;
};

export default function SubmitButton({ disabled }: Props) {
  return (
    <div className="flex items-center justify-end pt-2">
      <button
        type="submit"
        disabled={disabled}
        className="w-full rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-md transition hover:bg-brand-dark hover:cursor-pointer hover:shadow-lg disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
      >
        Anonymize Dataset
      </button>
    </div>
  );
}
