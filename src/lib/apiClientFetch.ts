import { parseBody } from '@/lib/http/parseBody';
import { CONNECTION_ERROR_MESSAGE } from '@/lib/http/messages';
import { ApiClientError } from '@/lib/http/errors';

export { ApiClientError } from '@/lib/http/errors';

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
      throw new ApiClientError({
        kind: 'network',
        message: CONNECTION_ERROR_MESSAGE,
      });
    })
    .then((res) =>
      parseBody(res, ApiClientError).then((body) => {
        if (!res.ok) {
          if (res.status === 401 && typeof window !== 'undefined') {
            window.dispatchEvent(new Event('auth:expire'));
          }

          throw new ApiClientError({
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
