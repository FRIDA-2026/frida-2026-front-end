'use server';

import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';
import { createDatasetSchema } from '@/schemas/dataset/CreateDatasetSchema';
import z from 'zod';
import UploadDatasetImage from './UploadDatasetImage';
import { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';

export async function createDatasetRequest(
  body: z.infer<typeof createDatasetSchema>,
): Promise<GetDatasetResponse> {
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
    if (e instanceof ApiServerError && e.kind === 'auth') {
      throw new Error('You must be logged in to perform this action.');
    }

    if (e instanceof ApiServerError && e.kind === 'http') {
      throw new Error(e.message);
    }

    throw new Error(
      e instanceof Error
        ? e.message
        : 'Dataset creation failed. Please try again later.',
    );
  }
}
