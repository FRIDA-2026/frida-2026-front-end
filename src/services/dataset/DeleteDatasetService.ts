import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function deleteDatasetService(datasetId: number) {
    try {
        const response = await apiServerFetch(`/api/datasets/${datasetId}`, {
            method: 'DELETE',
            signal: AbortSignal.timeout(8000),
        });

        return response;
    } catch (error) {
        if (error instanceof ApiServerError) {
            if (error?.kind === 'auth' || error?.status === 401) {
                throw new Error('Not logged in.');
            }

            if (error?.kind === 'network') {
                throw new Error('Failed to connect to the server. Try again later.');
            }

            if (error?.kind === 'http' && error?.status === 404) {
                throw new Error('Dataset not found or already deleted.');
            }
        }

        throw new Error(
            'Failed to delete the dataset. Try again later.'
        );
    }
}