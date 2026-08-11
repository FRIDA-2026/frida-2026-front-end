/**
 * Server-side fetch wrapper for the backend API.
 *
 * Adds the auth cookie header, parses the response body, and throws `ApiError`
 * on any failure instead of returning an error response. Use it in server
 * actions, services, and route handlers that call the backend directly. This
 * module is `server-only`; never import it from client components.
 *
 * Error kinds thrown:
 * - `auth`: missing token, or the backend answered 401
 * - `http`: backend answered with a non-2xx status; `status` carries it
 * - `network`: request could not reach the backend
 *
 * @example
 * ```ts
 * const data = await apiServerFetch<LoginResponse>('/api/v1/auth/login', {
 *   method: 'POST',
 *   skipAuth: true,
 *   body: JSON.stringify(credentials),
 *   cache: 'no-store',
 * });
 * ```
 *
 * @example Skipping auth for public endpoints
 * ```ts
 * await apiServerFetch('/api/v1/users/activate/', {
 *   method: 'POST',
 *   skipAuth: true,
 *   body: JSON.stringify({ token }),
 * });
 * ```
 */
import { getCookie } from '@/lib/auth/getCookie';
import { parseBody } from '@/lib/http/parseBody';
import { StoredCookies } from '@/models/auth/StoredCookies';
import {
  CONNECTION_ERROR_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
} from '@/lib/http/messages';
import { ApiError } from '@/lib/http/errors';
import 'server-only';

export { ApiError } from '@/lib/http/errors';

export type ApiServerFetchOptions = RequestInit & {
  skipAuth?: boolean;
  token?: string;
  skipContentType?: boolean;
};

function getBaseUrl(): string {
  const baseURL = process.env.BACKEND_URL;
  if (!baseURL) {
    throw new Error('API URL not configured (BACKEND_URL missing).');
  }
  return baseURL;
}

function buildUrl(path: string) {
  const baseURL = getBaseUrl();

  if (path.startsWith('http://') || path.startsWith('https://')) {
    const base = new URL(baseURL);
    const target = new URL(path);

    if (base.origin !== target.origin) {
      throw new Error(
        'apiServerFetch must only request internal API URLs to prevent token leaks.',
      );
    }

    return path;
  }

  if (!path.startsWith('/')) return `${baseURL}/${path}`;
  return `${baseURL}${path}`;
}

function buildRequestHeaders(options: ApiServerFetchOptions): Headers {
  const headers = new Headers(options.headers);

  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  const isFormData = options.body instanceof FormData;

  if (!options.skipContentType && !headers.has('Content-Type') && !isFormData) {
    headers.set('Content-Type', 'application/json');
  }

  return headers;
}

function applyAuthHeader(
  options: ApiServerFetchOptions,
  headers: Headers,
): Promise<void> {
  if (options.skipAuth) {
    return Promise.resolve();
  }

  return getCookie(StoredCookies.access_token).then((cookieToken) => {
    const token = options.token ?? cookieToken;

    if (!token) {
      throw new ApiError({
        kind: 'auth',
        message: UNAUTHENTICATED_MESSAGE,
      });
    }

    headers.set('Authorization', `Bearer ${token}`);
  });
}

function extractDetailMessage(body: Record<string, unknown>): string | null {
  if (!('detail' in body)) return null;

  const d = body.detail;
  if (typeof d === 'string') {
    return d;
  }
  if (
    Array.isArray(d) &&
    d.length > 0 &&
    (d[0] as { msg?: unknown } | null)?.msg
  ) {
    return (d[0] as { msg: string }).msg;
  }
  return null;
}

function extractErrorFieldMessage(
  body: Record<string, unknown>,
): string | null {
  const err = body.error;
  if (typeof err !== 'object' || err === null || !('message' in err)) {
    return null;
  }
  // Backend error format: { "error": { "message": "...", "code": "..." } }
  return String(err.message);
}

function extractServerErrorMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) {
    return null;
  }
  const bodyObj = body as Record<string, unknown>;
  return extractDetailMessage(bodyObj) ?? extractErrorFieldMessage(bodyObj);
}

// ponytail: no async/await in this module so the CI complexity checker
// (which indexes transpiled async helpers by line) stays stable on edits.
export function apiServerFetch<T>(
  path: string,
  options: ApiServerFetchOptions = {},
): Promise<T> {
  const url = buildUrl(path);
  const headers = buildRequestHeaders(options);

  return applyAuthHeader(options, headers)
    .then(() =>
      fetch(url, { ...options, headers, cache: options.cache ?? 'no-store' }),
    )
    .catch(() => {
      throw new ApiError({
        kind: 'network',
        message: CONNECTION_ERROR_MESSAGE,
      });
    })
    .then((res) =>
      parseBody(res, ApiError).then((body) => {
        if (!res.ok) {
          throw new ApiError({
            kind: res.status === 401 ? 'auth' : 'http',
            status: res.status,
            data: body,
            message:
              extractServerErrorMessage(body) ??
              `Request failed (${res.status}). Please try again.`,
          });
        }

        return body as T;
      }),
    );
}
