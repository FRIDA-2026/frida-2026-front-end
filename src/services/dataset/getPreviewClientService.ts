import { apiClientFetch } from '@/lib/apiClientFetch';
import type { PreviewData } from '@/models/dataset/PreviewData';

export async function getPreview(datasetId: number): Promise<PreviewData> {
  return apiClientFetch<PreviewData>(`/api/datasets/${datasetId}/preview`);
}
