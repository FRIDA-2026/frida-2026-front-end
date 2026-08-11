import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  DATASET_DELETE_FAILED_MESSAGE,
  DATASET_DELETE_INVALID_PASSWORD_MESSAGE,
  DATASET_DELETE_PASSWORD_REQUIRED_MESSAGE,
  DATASET_NOT_FOUND_OR_DELETED_MESSAGE,
  SESSION_EXPIRED_SHORT_MESSAGE,
} from '@/lib/http/messages';

function mapDeleteDatasetError(error: unknown): Error {
  return new Error(
    resolveApiErrorMessage(error, DATASET_DELETE_FAILED_MESSAGE, {
      byKind: { auth: SESSION_EXPIRED_SHORT_MESSAGE },
      byStatus: {
        422: DATASET_DELETE_PASSWORD_REQUIRED_MESSAGE,
        401: DATASET_DELETE_INVALID_PASSWORD_MESSAGE,
        404: DATASET_NOT_FOUND_OR_DELETED_MESSAGE,
      },
    }),
  );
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
