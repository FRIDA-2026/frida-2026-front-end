import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function deleteDatasetService(datasetId: number, password: string) {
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
                throw new Error('You do not have permission to delete this dataset.');
            }

            if (error?.kind === 'auth') {
                throw new Error('Session expired. Please log in again.');
            }

            if (error?.kind === 'network') {
                throw new Error('Failed to connect to the server. Try again later.');
            }

            if (error?.kind === 'http' && error?.status === 404) {
                throw new Error('Dataset not found or already deleted.');
            }
        }

        throw new Error('Failed to delete the dataset. Try again later.');
    }
}