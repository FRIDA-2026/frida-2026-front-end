import { ApiServerError } from '@/lib/apiServerFetch';

export function resolveAnonymizationError(
  e: unknown,
  fallbackMessage: string,
): never {
  if (e instanceof ApiServerError) {
    if (e.kind === 'auth')
      throw new Error('You must be logged in to perform this action.');

    if (e.kind === 'network') {
      throw new Error(
        'Unable to connect to the server. Please try again later.',
      );
    }

    if (e.kind === 'http') {
      throw new Error(e.message || fallbackMessage);
    }
  }

  throw new Error(fallbackMessage);
}
