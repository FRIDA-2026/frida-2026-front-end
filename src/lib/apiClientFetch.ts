import { parseBody } from '@/lib/http/parseBody';
import { CONNECTION_ERROR_MESSAGE } from '@/lib/http/messages';
import { ApiClientError } from '@/lib/http/errors';

export { ApiClientError } from '@/lib/http/errors';

export type ApiClientFetchOptions = RequestInit & {
  skipContentType?: boolean;
};

export async function apiClientFetch<T>(
  path: string,
  options: ApiClientFetchOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (!options.skipContentType && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiClientError({
      kind: 'network',
      message: CONNECTION_ERROR_MESSAGE,
    });
  }

  const body = await parseBody(res, ApiClientError);

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth:expire'));
    }

    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? (body as Record<string, unknown>).detail
        : null;

    const errorField =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof (body as Record<string, unknown>).error === 'string'
        ? (body as Record<string, unknown>).error
        : null;

    let errorMessage = `Request failed (${res.status}).`;

    if (typeof detail === 'string') {
      errorMessage = detail;
    } else if (typeof errorField === 'string') {
      errorMessage = errorField;
    } else if (Array.isArray(detail) && detail.length > 0) {
      const firstError = detail[0];
      if (firstError?.msg) {
        errorMessage = firstError.msg;
      }
    }

    throw new ApiClientError({
      kind: res.status === 401 ? 'auth' : 'http',
      status: res.status,
      data: body,
      message: errorMessage,
    });
  }

  return body as T;
}
