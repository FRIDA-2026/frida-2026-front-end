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
