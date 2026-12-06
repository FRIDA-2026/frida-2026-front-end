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

function extractColumns(body: unknown): ColumnDescription[] | null {
  const columns =
    typeof body === 'object' && body !== null && 'columns' in body
      ? (body as { columns: unknown }).columns
      : undefined;

  if (!Array.isArray(columns) || !columns.every(isColumnDescription)) {
    return null;
  }

  return columns;
}

function handleColumnSuggestionsError(error: unknown): NextResponse {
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

export function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  return params
    .then(({ datasetId }) =>
      request
        .json()
        .then((body: unknown): NextResponse | Promise<NextResponse> => {
          const columns = extractColumns(body);
          if (!columns) {
            return NextResponse.json(
              { error: INVALID_COLUMNS_PAYLOAD_MESSAGE },
              { status: 400 },
            );
          }

          return apiServerFetch<ColumnSuggestion[]>(
            `/api/v1/datasets/${datasetId}/column-suggestions`,
            {
              method: 'POST',
              body: JSON.stringify({ columns }),
              signal: AbortSignal.timeout(310000),
              cache: 'no-store',
            },
          ).then((suggestions) => NextResponse.json(suggestions));
        }),
    )
    .catch(handleColumnSuggestionsError);
}
