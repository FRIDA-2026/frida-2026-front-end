'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  DATASET_CREATION_FAILED_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
} from '@/lib/http/messages';
import { createDatasetSchema } from '@/schemas/dataset/CreateDatasetSchema';
import z from 'zod';
import UploadDatasetImage from './UploadDatasetImage';
import { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';

export async function createDatasetRequest(
  body: z.infer<typeof createDatasetSchema>,
) {
  try {
    const response: GetDatasetResponse = await apiServerFetch(
      '/api/v1/datasets/',
      {
        method: 'POST',
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      },
    );

    if (body.image_file) {
      const datasetId = response.id;
      await UploadDatasetImage(datasetId, body.image_file);
    }

    return response;
  } catch (e) {
    throw new Error(
      resolveApiErrorMessage(e, DATASET_CREATION_FAILED_MESSAGE, {
        byKind: { auth: UNAUTHENTICATED_MESSAGE },
      }),
    );
  }
}
