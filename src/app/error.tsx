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
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-muted-foreground text-sm">
        {process.env.NODE_ENV === 'development'
          ? error.message
          : 'An unexpected error occurred. Please try again.'}
      </p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 bg-[#005FC9] text-white rounded-lg hover:bg-[#004EB5] transition-colors cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
