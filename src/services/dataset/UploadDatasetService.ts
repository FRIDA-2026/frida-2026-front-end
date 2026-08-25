import { apiClientFetch } from '@/lib/apiClientFetch';
import type { UploadDatasetResponse } from '@/models/dataset/UploadDatasetResponse';

/**
 * POST /datasets/{id}/upload via the Next proxy. The backend converts the
 * file to canonical Parquet in a background task and returns an async task
 * handle; the schema is read from GET /datasets/{id}/preview after the task
 * succeeds (poll+preview live in AnonymizationForm.pollUploadTask).
 */
export function uploadDatasetService(
  datasetId: string,
  file: File,
): Promise<UploadDatasetResponse> {
  const body = new FormData();
  body.set('file', file);
  return apiClientFetch<UploadDatasetResponse>(
    `/api/datasets/${datasetId}/upload`,
    { method: 'POST', body, skipContentType: true },
  );
}
