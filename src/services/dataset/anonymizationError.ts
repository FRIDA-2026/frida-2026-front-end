import { ApiServerError } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';

export function resolveAnonymizationError(
  e: unknown,
  fallbackMessage: string,
): never {
  if (e instanceof ApiServerError) {
    if (e.kind === 'auth')
      throw new Error('You must be logged in to perform this action.');

    if (isNetworkError(e)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    if (e.kind === 'http') {
      throw new Error(e.message || fallbackMessage);
    }
  }

  throw new Error(fallbackMessage);
}
