'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import type { DatasetFormats } from '@/models/dataset/DatasetFormats';

export function getDatasetFormatsService(): Promise<DatasetFormats> {
  return apiServerFetch<DatasetFormats>('/api/v1/datasets/formats', {
    method: 'GET',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
}
