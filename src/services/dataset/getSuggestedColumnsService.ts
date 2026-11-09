'use server';

import { ApiError, apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  FORBIDDEN_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
} from '@/lib/http/messages';
import { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';

export async function getSuggestedColumnsRequest(
  datasetId: string,
): Promise<ColumnSuggestion[]> {
  try {
    return await apiServerFetch<ColumnSuggestion[]>(
      `/api/v1/datasets/${datasetId}/column-suggestions`,
      {
        method: 'GET',
        signal: AbortSignal.timeout(8000),
        cache: 'no-store',
      },
    );
  } catch (e) {
    if (e instanceof ApiError) {
      throw new Error(
        resolveApiErrorMessage(e, 'Failed to get column recommendations', {
          byKind: { auth: UNAUTHENTICATED_MESSAGE },
          byStatus: { 403: FORBIDDEN_MESSAGE },
        }),
      );
    }

    throw e instanceof Error
      ? e
      : new Error('An unexpected error occurred. Please try again.');
  }
}
