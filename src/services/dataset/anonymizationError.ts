import { ApiServerError } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
} from '@/lib/http/messages';

export function resolveAnonymizationError(
  e: unknown,
  fallbackMessage: string,
): never {
  if (e instanceof ApiServerError) {
    if (e.kind === 'auth') throw new Error(UNAUTHENTICATED_MESSAGE);

    if (isNetworkError(e)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    if (e.kind === 'http') {
      throw new Error(e.message || fallbackMessage);
    }
  }

  throw new Error(fallbackMessage);
}
