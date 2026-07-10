export async function downloadDatasetService(datasetId: number) {
  let response: Response;

  try {
    response = await fetch(`/api/datasets/${datasetId}/download`);
  } catch {
    throw new Error('Failed to connect to server. Try again later.');
  }

  if (!response.ok) {
    throw new Error('Error while downloading the dataset file.');
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get('Content-Disposition');
  let filename = `dataset-${datasetId}.csv`;

  if (contentDisposition && contentDisposition.includes('filename=')) {
    filename = contentDisposition.split('filename=')[1].replace(/["']/g, '');
  }

  return { blob, filename };
}
