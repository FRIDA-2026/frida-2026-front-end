export async function downloadDatasetService(datasetId: number) {
    const response = await fetch(`/api/datasets/${datasetId}/download`);

    if (!response.ok) {
        throw new Error('Error while downloading the dataset file.');
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get('Content-Disposition');
    let filename = `dataset-${datasetId}.csv`;

    if (contentDisposition && contentDisposition.includes('filename=')) {
        filename = contentDisposition
            .split('filename=')[1]
            .replace(/["']/g, '');
    }

    return { blob, filename };
}