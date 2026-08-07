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
