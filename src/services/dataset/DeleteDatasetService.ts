import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import {
  CONNECTION_ERROR_MESSAGE,
  DATASET_DELETE_FAILED_MESSAGE,
  DATASET_DELETE_INVALID_PASSWORD_MESSAGE,
  DATASET_DELETE_PASSWORD_REQUIRED_MESSAGE,
  DATASET_NOT_FOUND_OR_DELETED_MESSAGE,
  SESSION_EXPIRED_SHORT_MESSAGE,
} from '@/lib/http/messages';
import { isNetworkError } from '@/lib/http/errors';

function mapDeleteDatasetError(error: unknown): Error {
  if (error instanceof ApiServerError) {
    if (error.status === 422) {
      return new Error(DATASET_DELETE_PASSWORD_REQUIRED_MESSAGE);
    }

    if (error.status === 401) {
      return new Error(DATASET_DELETE_INVALID_PASSWORD_MESSAGE);
    }

    if (error.kind === 'auth') {
      return new Error(SESSION_EXPIRED_SHORT_MESSAGE);
    }

    if (isNetworkError(error)) {
      return new Error(CONNECTION_ERROR_MESSAGE);
    }

    if (error.kind === 'http' && error.status === 404) {
      return new Error(DATASET_NOT_FOUND_OR_DELETED_MESSAGE);
    }
  }

  return new Error(DATASET_DELETE_FAILED_MESSAGE);
}

export async function deleteDatasetService(
  datasetId: number,
  password: string,
) {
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
    throw mapDeleteDatasetError(error);
  }
}
