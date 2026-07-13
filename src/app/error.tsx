'use client';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h2 className="text-xl font-semibold">An unexpected error occurred</h2>
      <p className="text-muted-foreground text-sm">
        {process.env.NODE_ENV === 'development'
          ? error.message
          : 'Please try again or go back to the previous page.'}
      </p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
