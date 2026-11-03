'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';

export async function getSuggestedColumnsRequest(
  datasetId: string,
): Promise<ColumnSuggestion[]> {
  const response = await apiServerFetch<ColumnSuggestion[]>(
    `/api/v1/datasets/${datasetId}/column-suggestions`,
    {
      method: 'GET',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    },
  );
  return response;
}
