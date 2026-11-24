import { NextResponse } from 'next/server';
import { ApiError, apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  FORBIDDEN_MESSAGE,
  INVALID_COLUMNS_PAYLOAD_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
  UNEXPECTED_ERROR_MESSAGE,
} from '@/lib/http/messages';
import type { ColumnDescription } from '@/models/anonymization/ColumnDescription';
import type { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';

export const dynamic = 'force-dynamic';

function isColumnDescription(value: unknown): value is ColumnDescription {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.column_name === 'string' &&
    typeof record.column_description === 'string'
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  try {
    const { datasetId } = await params;
    const body: unknown = await request.json();
    const columns =
      typeof body === 'object' && body !== null && 'columns' in body
        ? (body as { columns: unknown }).columns
        : undefined;

    if (!Array.isArray(columns) || !columns.every(isColumnDescription)) {
      return NextResponse.json(
        { error: INVALID_COLUMNS_PAYLOAD_MESSAGE },
        { status: 400 },
      );
    }

    const suggestions = await apiServerFetch<ColumnSuggestion[]>(
      `/api/v1/datasets/${datasetId}/column-suggestions`,
      {
        method: 'POST',
        body: JSON.stringify({ columns }),
        signal: AbortSignal.timeout(8000),
        cache: 'no-store',
      },
    );

    return NextResponse.json(suggestions);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: INVALID_COLUMNS_PAYLOAD_MESSAGE },
        { status: 400 },
      );
    }

    if (error instanceof ApiError) {
      const status =
        error.kind === 'auth'
          ? 401
          : error.kind === 'network'
            ? 503
            : (error.status ?? 500);
      const message = resolveApiErrorMessage(
        error,
        'Failed to get column recommendations',
        {
          byKind: { auth: UNAUTHENTICATED_MESSAGE },
          byStatus: { 403: FORBIDDEN_MESSAGE },
        },
      );
      return NextResponse.json({ error: message }, { status });
    }

    return NextResponse.json(
      { error: UNEXPECTED_ERROR_MESSAGE },
      { status: 500 },
    );
  }
}
