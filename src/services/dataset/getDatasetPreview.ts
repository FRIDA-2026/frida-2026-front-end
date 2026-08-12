import 'server-only';

import { apiServerFetch } from '@/lib/apiServerFetch';
import type { DatasetPreviewResponse } from '@/models/dataset/DatasetPreviewResponse';

export function getDatasetPreview(id: number): Promise<DatasetPreviewResponse> {
  return apiServerFetch<DatasetPreviewResponse>(
    `/api/v1/datasets/${id}/preview`,
    {
      method: 'GET',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    },
  );
}
