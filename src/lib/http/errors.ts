import { CONNECTION_ERROR_MESSAGE } from './messages';

export { CONNECTION_ERROR_MESSAGE } from './messages';

export class ApiServerError extends Error {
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
    this.name = 'ApiServerError';
    this.kind = args.kind;
    this.status = args.status;
    this.data = args.data;
  }
}

export class ApiClientError extends Error {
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
    this.name = 'ApiClientError';
    this.kind = args.kind;
    this.status = args.status;
    this.data = args.data;
  }
}

export function isNetworkError(error: unknown): boolean {
  return (error as { kind?: unknown } | null)?.kind === 'network';
}

type ApiErrorLike = {
  kind?: unknown;
  status?: unknown;
  message?: unknown;
};

export function resolveApiErrorMessage(
  error: unknown,
  fallback: string,
  overrides: { byStatus?: Record<number, string> } = {},
): string {
  if (error && typeof error === 'object') {
    const e = error as ApiErrorLike;
    const isApiError =
      e.kind === 'network' ||
      e.kind === 'http' ||
      e.kind === 'auth' ||
      typeof e.status === 'number';

    if (isApiError) {
      if (e.kind === 'network') return CONNECTION_ERROR_MESSAGE;
      if (e.kind === 'auth') {
        return 'Your session has expired. Please log in again.';
      }
      if (typeof e.status === 'number' && overrides.byStatus?.[e.status]) {
        return overrides.byStatus[e.status];
      }
      if (typeof e.message === 'string' && e.message) return e.message;
    }
  }
  return fallback;
}
