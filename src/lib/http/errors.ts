/**
 * Central error vocabulary for API calls.
 *
 * Every fetch wrapper (`apiServerFetch`, `apiClientFetch`) normalizes failures
 * into an `ApiError` carrying a `kind` (`http` | `network` | `auth`), an
 * optional HTTP `status`, and the best available `message`. This module owns
 * the class plus the two helpers used everywhere else to turn an unknown thrown
 * value into a user-facing message.
 *
 * ## ApiError
 *
 * Use `instanceof` when you need to branch on the error itself; prefer
 * `resolveApiErrorMessage` when you only need a message. The fetch wrappers
 * re-export it, so you can also import it from `@/lib/apiServerFetch` or
 * `@/lib/apiClientFetch`.
 *
 * ## resolveApiErrorMessage
 *
 * Resolves an unknown error to a user-facing message. Precedence (first match
 * wins):
 *
 * 1. `overrides.byStatus[status]`, for example 422 with a specific validation message
 * 2. kind `network` -> `overrides.byKind.network` ?? `CONNECTION_ERROR_MESSAGE`
 * 3. kind `auth` -> `overrides.byKind.auth` ?? `SESSION_EXPIRED_MESSAGE`
 * 4. `error.message` (backend detail, when present)
 * 5. `fallback`
 *
 * @example Server action: map and rethrow a user-facing Error
 * ```ts
 * try {
 *   return await apiServerFetch(`/api/v1/users/${id}`, {
 *     method: 'PUT',
 *     body: JSON.stringify(fields),
 *     cache: 'no-store',
 *   });
 * } catch (e) {
 *   throw new Error(
 *     resolveApiErrorMessage(e, USER_UPDATE_FAILED_MESSAGE, {
 *       byKind: { auth: UNAUTHENTICATED_MESSAGE },
 *       byStatus: { 422: 'Validation failed' },
 *     }),
 *   );
 * }
 * ```
 *
 * ## apiErrorKind
 *
 * Returns the kind of an unknown error, or `null`. Use it only when you must
 * branch on the kind itself (for example, `refreshTokens` returns null on
 * non-network errors); for messages, use `resolveApiErrorMessage`. There is
 * deliberately no per-kind helper (no isNetworkError, no isAuthError); this one
 * function covers all three kinds.
 *
 * @example Branch on the error kind
 * ```ts
 * if (apiErrorKind(error) === 'network') {
 *   throw new Error(CONNECTION_ERROR_MESSAGE);
 * }
 * return null;
 * ```
 */
import { CONNECTION_ERROR_MESSAGE, SESSION_EXPIRED_MESSAGE } from './messages';

export { CONNECTION_ERROR_MESSAGE, SESSION_EXPIRED_MESSAGE } from './messages';

export class ApiError extends Error {
  kind: 'http' | 'network' | 'auth';
  status?: number;
  data?: unknown;

  constructor(args: {
    message: string;
    kind: 'http' | 'network' | 'auth';
    status?: number;
    data?: unknown;
  }) {
    super(args.message);
    this.name = 'ApiError';
    this.kind = args.kind;
    this.status = args.status;
    this.data = args.data;
  }
}

type ApiErrorLike = {
  kind?: unknown;
  status?: unknown;
  message?: unknown;
};

function apiErrorFromUnknown(error: unknown): ApiErrorLike | null {
  if (error && typeof error === 'object') {
    const e = error as ApiErrorLike;
    if (
      e.kind === 'network' ||
      e.kind === 'http' ||
      e.kind === 'auth' ||
      typeof e.status === 'number'
    ) {
      return e;
    }
  }
  return null;
}

export function apiErrorKind(
  error: unknown,
): 'auth' | 'network' | 'http' | null {
  const e = apiErrorFromUnknown(error);
  if (!e) return null;
  if (e.kind === 'auth' || e.kind === 'network' || e.kind === 'http') {
    return e.kind;
  }
  return null;
}

type ApiErrorMessageOverrides = {
  byKind?: Partial<Record<'auth' | 'network' | 'http', string>>;
  byStatus?: Record<number, string>;
};

function statusOverrideMessage(
  e: ApiErrorLike,
  overrides: ApiErrorMessageOverrides,
): string | null {
  if (typeof e.status === 'number' && overrides.byStatus?.[e.status]) {
    return overrides.byStatus[e.status];
  }
  return null;
}

function networkMessage(overrides: ApiErrorMessageOverrides): string {
  return overrides.byKind?.network ?? CONNECTION_ERROR_MESSAGE;
}

function authMessage(overrides: ApiErrorMessageOverrides): string {
  return overrides.byKind?.auth ?? SESSION_EXPIRED_MESSAGE;
}

function resolveErrorKindMessage(
  e: ApiErrorLike,
  fallback: string,
  overrides: ApiErrorMessageOverrides,
): string {
  const statusMessage = statusOverrideMessage(e, overrides);
  if (statusMessage) {
    return statusMessage;
  }
  if (e.kind === 'network') {
    return networkMessage(overrides);
  }
  if (e.kind === 'auth') {
    return authMessage(overrides);
  }
  if (typeof e.message === 'string' && e.message) {
    return e.message;
  }
  return fallback;
}

export function resolveApiErrorMessage(
  error: unknown,
  fallback: string,
  overrides: ApiErrorMessageOverrides = {},
): string {
  const e = apiErrorFromUnknown(error);
  if (!e) {
    return fallback;
  }
  return resolveErrorKindMessage(e, fallback, overrides);
}
