import { apiClientFetch } from '@/lib/apiClientFetch';

export async function deleteDatasetService(datasetId: number) {
    const response = await apiClientFetch(`/api/datasets/${datasetId}`, {
        method: 'DELETE',
    });

    return response;
}