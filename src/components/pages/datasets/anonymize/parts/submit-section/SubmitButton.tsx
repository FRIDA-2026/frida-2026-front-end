type Props = {
  isPending: boolean;
};

export default function SubmitButton({ isPending }: Props) {
  return (
    <div className="flex items-center justify-end pt-2">
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-md transition hover:bg-brand-dark hover:cursor-pointer hover:shadow-lg disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
      >
        {isPending ? (
          <span className="flex w-full items-center justify-center gap-2">
            <span className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Preparing Dataset...
          </span>
        ) : (
          'Save'
        )}
      </button>
    </div>
  );
}
