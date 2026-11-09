'use server';

import { ApiError, apiServerFetch } from '@/lib/apiServerFetch';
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
    if (e instanceof ApiError && e.kind === 'network') {
      throw new Error('Unable to connect to server.');
    }

    if (e instanceof ApiError && e.kind === 'http') {
      switch (e.status) {
        case 400:
          throw new Error('No file attached to the dataset.');
        case 401:
          throw new Error('Not authorized.');
        case 403:
          throw new Error('Not authorized.');
        case 404:
          throw new Error('Dataset not found.');
        case 409:
          throw new Error('Dataset processing or processed.');
      }
    }

    throw e instanceof Error
      ? e
      : new Error('An unexpected error occurred. Please try again.');
  }
}
