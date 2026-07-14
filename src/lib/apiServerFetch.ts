import { getCookie } from '@/lib/auth/getCookie';
import { parseBody } from '@/lib/http/parseBody';
import { StoredCookies } from '@/models/auth/StoredCookies';
import 'server-only';

export type ApiServerFetchOptions = RequestInit & {
  skipAuth?: boolean;
  token?: string;
  skipContentType?: boolean;
};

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

export async function apiServerFetch<T>(
  path: string,
  options: ApiServerFetchOptions = {},
): Promise<T> {
  const url = buildUrl(path);

  const headers = new Headers(options.headers);

  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  const isFormData = options.body instanceof FormData;

  if (!options.skipContentType && !headers.has('Content-Type') && !isFormData) {
    headers.set('Content-Type', 'application/json');
  }

  if (!options.skipAuth) {
    const token =
      options.token ?? (await getCookie(StoredCookies.access_token));

    if (!token) {
      throw new ApiServerError({
        kind: 'auth',
        message: 'You must be logged in to perform this action.',
      });
    }

    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      cache: options.cache ?? 'no-store',
    });
  } catch {
    throw new ApiServerError({
      kind: 'network',
      message: 'Unable to connect to the server. Please try again later.',
    });
  }

  const body = await parseBody(res, ApiServerError);

  if (!res.ok) {
    const bodyObj = typeof body === 'object' && body !== null ? body : null;

    let errorMessage = `Request failed (${res.status}). Please try again.`;

    if (bodyObj) {
      // Backend error format: { "detail": "..." }
      if ('detail' in bodyObj) {
        const d = bodyObj.detail;
        if (typeof d === 'string') {
          errorMessage = d;
        } else if (Array.isArray(d) && d.length > 0 && d[0]?.msg) {
          errorMessage = d[0].msg;
        }
      } else if (
        'error' in bodyObj &&
        typeof bodyObj.error === 'object' &&
        bodyObj.error &&
        'message' in bodyObj.error
      ) {
        // Backend error format: { "error": { "message": "...", "code": "..." } }
        errorMessage = String(bodyObj.error.message);
      }
    }

    throw new ApiServerError({
      kind: 'http',
      status: res.status,
      data: body,
      message: errorMessage,
    });
  }

  return body as T;
}
