'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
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
    // if (e instanceof ApiError && e.kind === 'http' && e.status === 404) {
    // return null;
    // }

    throw e instanceof Error
      ? e
      : new Error('An unexpected error occurred. Please try again.');
  }
}
