'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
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
    throw new Error(
      resolveApiErrorMessage(e, DATASET_CREATION_FAILED_MESSAGE, {
        byKind: { auth: UNAUTHENTICATED_MESSAGE },
      }),
    );
  }
}
