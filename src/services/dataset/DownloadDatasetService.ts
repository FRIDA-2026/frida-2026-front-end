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
    const match = contentDisposition.match(/filename\*?=(?:UTF-8\'\')?"?([^"';]+)"?/);
    if (match) {
      filename = match[1];
    } else {
      filename = contentDisposition.split('filename=')[1].split(';')[0].replace(/["']/g, '').trim();
    }
  }

  return { blob, filename };
}
