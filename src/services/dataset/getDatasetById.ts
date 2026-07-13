import 'server-only';

import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';

export async function getDatasetById(
  id: number,
): Promise<GetDatasetResponse | null> {
  try {
    return await apiServerFetch<GetDatasetResponse>(`/api/v1/datasets/${id}/`, {
      method: 'GET',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'http' && e.status === 404) {
      return null;
    }

    throw e instanceof Error
      ? e
      : new Error('An unexpected error occurred. Please try again.');
  }
}
