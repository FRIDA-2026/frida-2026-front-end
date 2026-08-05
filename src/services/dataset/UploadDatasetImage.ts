'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  DATASET_CREATION_FAILED_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
} from '@/lib/http/messages';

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
      throw new Error(UNAUTHENTICATED_MESSAGE);
    }

    if (isNetworkError(e)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw new Error(DATASET_CREATION_FAILED_MESSAGE);
  }
}
