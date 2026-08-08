/**
 * Client-side fetch wrapper for the Next.js API routes under `src/app/api`.
 *
 * Sends the request from the browser, parses the response body, and throws
 * `ApiError` on any failure. A 401 response also dispatches an `auth:expire`
 * event so the auth context can react. Use it in client components and hooks;
 * it is the client counterpart of `apiServerFetch`.
 *
 * Error kinds thrown:
 * - `auth`: backend answered 401 (an `auth:expire` event is dispatched)
 * - `http`: backend answered with a non-2xx status; `status` carries it
 * - `network`: request could not reach the route handler
 *
 * @example
 * ```ts
 * const data = await apiClientFetch<{ task_id?: string }>(
 *   '/api/anonymization/submit',
 *   {
 *     method: 'POST',
 *     body: formData,
 *     skipContentType: true,
 *   },
 * );
 * ```
 */
import { parseBody } from '@/lib/http/parseBody';
import { CONNECTION_ERROR_MESSAGE } from '@/lib/http/messages';
import { ApiError } from '@/lib/http/errors';

export { ApiError } from '@/lib/http/errors';

export type ApiClientFetchOptions = RequestInit & {
  skipContentType?: boolean;
};

function buildClientHeaders(options: ApiClientFetchOptions): Headers {
  const headers = new Headers(options.headers);

  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (!options.skipContentType && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return headers;
}

function extractClientDetail(body: Record<string, unknown>): string | null {
  if (Array.isArray(body.detail) && body.detail.length > 0) {
    const firstError = body.detail[0] as { msg?: unknown } | null;
    if (firstError?.msg) {
      return String(firstError.msg);
    }
  }
  return null;
}

function extractClientErrorMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) {
    return null;
  }

  const record = body as Record<string, unknown>;

  if (typeof record.detail === 'string') {
    return record.detail;
  }
  if (typeof record.error === 'string') {
    return record.error;
  }
  return extractClientDetail(record);
}

// ponytail: no async/await in this module so the CI complexity checker
// (which indexes transpiled async helpers by line) stays stable on edits.
export function apiClientFetch<T>(
  path: string,
  options: ApiClientFetchOptions = {},
): Promise<T> {
  const headers = buildClientHeaders(options);

  return fetch(path, { ...options, headers })
    .catch(() => {
      throw new ApiError({
        kind: 'network',
        message: CONNECTION_ERROR_MESSAGE,
      });
    })
    .then((res) =>
      parseBody(res, ApiError).then((body) => {
        if (!res.ok) {
          if (res.status === 401 && typeof window !== 'undefined') {
            window.dispatchEvent(new Event('auth:expire'));
          }

          throw new ApiError({
            kind: res.status === 401 ? 'auth' : 'http',
            status: res.status,
            data: body,
            message:
              extractClientErrorMessage(body) ??
              `Request failed (${res.status}).`,
          });
        }

        return body as T;
      }),
    );
}
