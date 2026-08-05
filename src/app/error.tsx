'use client';

import { handleLogout } from '@/actions/auth/handleLogout';
import { CONNECTION_ERROR_MESSAGE } from '@/lib/http/messages';

function errorKind(error: Error & { kind?: unknown }): string | undefined {
  return typeof error.kind === 'string' ? error.kind : undefined;
}

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string; kind?: unknown };
  reset: () => void;
}) {
  const kind = errorKind(error);
  const message =
    kind === 'network'
      ? CONNECTION_ERROR_MESSAGE
      : process.env.NODE_ENV === 'development'
        ? error.message
        : 'Please try again or go back to the previous page.';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h2 className="text-xl font-semibold">An unexpected error occurred</h2>
      <p className="text-muted-foreground text-sm">{message}</p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => reset()}
          className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors cursor-pointer"
        >
          Try again
        </button>
        <button
          onClick={() => handleLogout()}
          className="px-4 py-2 border rounded-lg text-foreground hover:bg-accent transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
