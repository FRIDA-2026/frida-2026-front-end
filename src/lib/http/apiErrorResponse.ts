import { NextResponse } from 'next/server';
import { ApiServerError } from '@/lib/http/errors';

export function apiErrorResponse(error: unknown): NextResponse {
  if (error instanceof ApiServerError) {
    if (error.kind === 'auth') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.kind === 'http') {
      return NextResponse.json(
        { error: 'Request failed. Please try again.' },
        { status: error.status ?? 500 },
      );
    }

    if (error.kind === 'network') {
      return NextResponse.json(
        { error: 'Service unavailable' },
        { status: 503 },
      );
    }
  }

  return NextResponse.json(
    { error: 'An unexpected error occurred. Please try again.' },
    { status: 500 },
  );
}
