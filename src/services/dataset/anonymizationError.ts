import { resolveApiErrorMessage } from '@/lib/http/errors';
import { UNAUTHENTICATED_MESSAGE } from '@/lib/http/messages';

export function resolveAnonymizationError(
  e: unknown,
  fallbackMessage: string,
): never {
  throw new Error(
    resolveApiErrorMessage(e, fallbackMessage, {
      byKind: { auth: UNAUTHENTICATED_MESSAGE },
    }),
  );
}
