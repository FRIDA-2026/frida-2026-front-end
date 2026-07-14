'use client';

import { parseBody } from '@/lib/http/parseBody';

export type ApiClientFetchOptions = RequestInit & {
  skipContentType?: boolean;
};

export class ApiClientError extends Error {
  kind: 'http' | 'network';
  status?: number;
  data?: unknown;

  constructor(args: {
    message: string;
    kind: 'http' | 'network';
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
      message: 'Unable to connect to the server. Please try again later.',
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

    let errorMessage = `Request failed (${res.status}).`;

    if (typeof detail === 'string') {
      errorMessage = detail;
    } else if (Array.isArray(detail) && detail.length > 0) {
      const firstError = detail[0];
      if (firstError?.msg) {
        errorMessage = firstError.msg;
      }
    }

    throw new ApiClientError({
      kind: 'http',
      status: res.status,
      data: body,
      message: errorMessage,
    });
  }

  return body as T;
}
