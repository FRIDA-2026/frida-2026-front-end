'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import type { DatasetFormats } from '@/models/dataset/DatasetFormats';

export async function getDatasetFormatsService(): Promise<DatasetFormats> {
  const result = await apiServerFetch<DatasetFormats>(
    '/api/v1/datasets/formats',
    {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    },
  );
  return result;
}
