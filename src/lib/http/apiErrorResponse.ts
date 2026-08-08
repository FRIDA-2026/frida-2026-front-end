/**
 * Route-handler error adapter.
 *
 * Converts an unknown thrown value (typically an `ApiError` from
 * `apiServerFetch`) into the `NextResponse` a Next.js route handler must
 * return. Use it in the catch block of route handlers under `src/app/api`;
 * it is the route-layer counterpart of `resolveApiErrorMessage`.
 *
 * Mapping:
 * - kind `auth` -> 401 `UNAUTHORIZED_MESSAGE`
 * - kind `http` -> `error.status ?? 500` `REQUEST_FAILED_MESSAGE`
 * - kind `network` -> 503 `SERVICE_UNAVAILABLE_MESSAGE`
 * - anything else -> 500 `UNEXPECTED_ERROR_MESSAGE`
 *
 * @example
 * ```ts
 * export async function POST(request: Request) {
 *   try {
 *     return await executeAnonymization(await request.formData());
 *   } catch (error) {
 *     if (error instanceof SyntaxError) {
 *       return NextResponse.json(
 *         { error: INVALID_COLUMNS_PAYLOAD_MESSAGE },
 *         { status: 400 },
 *       );
 *     }
 *     return apiErrorResponse(error);
 *   }
 * }
 * ```
 */
import { NextResponse } from 'next/server';
import { ApiError } from '@/lib/http/errors';
import {
  REQUEST_FAILED_MESSAGE,
  SERVICE_UNAVAILABLE_MESSAGE,
  UNAUTHORIZED_MESSAGE,
  UNEXPECTED_ERROR_MESSAGE,
} from '@/lib/http/messages';

export function apiErrorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    if (error.kind === 'auth') {
      return NextResponse.json(
        { error: UNAUTHORIZED_MESSAGE },
        { status: 401 },
      );
    }

    if (error.kind === 'http') {
      return NextResponse.json(
        { error: REQUEST_FAILED_MESSAGE },
        { status: error.status ?? 500 },
      );
    }

    if (error.kind === 'network') {
      return NextResponse.json(
        { error: SERVICE_UNAVAILABLE_MESSAGE },
        { status: 503 },
      );
    }
  }

  return NextResponse.json(
    { error: UNEXPECTED_ERROR_MESSAGE },
    { status: 500 },
  );
}
