'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function deleteDatasetService(
  datasetId: number,
  password: string,
): Promise<unknown> {
  try {
    const response = await apiServerFetch(`/api/v1/datasets/${datasetId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
      signal: AbortSignal.timeout(8000),
    });

    return response;
  } catch (error: unknown) {
    if (error instanceof ApiServerError) {
      if (error?.status === 422) {
        throw new Error('Verify your password and try again.');
      }

      if (error?.status === 401) {
        throw new Error('Incorrect password.');
      }

      if (error?.kind === 'auth') {
        throw new Error('Session expired. Please log in again.');
      }

      if (error?.kind === 'network') {
        throw new Error(
          'Unable to connect to the server. Please try again later.',
        );
      }

      if (error?.kind === 'http' && error?.status === 404) {
        throw new Error('Dataset not found or already deleted.');
      }
    }

    throw new Error('Failed to delete the dataset. Please try again later.');
  }
}
