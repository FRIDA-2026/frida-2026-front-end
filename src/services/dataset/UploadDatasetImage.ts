'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';

export default async function UploadDatasetImage(
  datasetId: number,
  file: File,
) {
  const formData = new FormData();
  formData.append('image_file', file);

  try {
    return await apiServerFetch(`/api/v1/datasets/${datasetId}/image`, {
      method: 'POST',
      body: formData,
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'auth') {
      throw new Error('You must be logged in to perform this action.');
    }

    if (isNetworkError(e)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw new Error('Dataset creation failed. Please try again later.');
  }
}
