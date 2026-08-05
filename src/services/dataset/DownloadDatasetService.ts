import { CONNECTION_ERROR_MESSAGE } from '@/lib/http/messages';

export async function downloadDatasetService(datasetId: number) {
  let response: Response;

  try {
    response = await fetch(`/api/datasets/${datasetId}/download`);
  } catch {
    throw new Error(CONNECTION_ERROR_MESSAGE);
  }

  if (!response.ok) {
    throw new Error('Failed to download the dataset file.');
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get('Content-Disposition');
  let filename = `dataset-${datasetId}.csv`;

  if (contentDisposition && contentDisposition.includes('filename=')) {
    // Extract just the filename token, ignore extra params like size=...
    // Also handles RFC 5987 filename* by falling back to the plain filename
    const match = contentDisposition.match(
      /filename\*?=(?:UTF-8\'\')?"?([^"';]+)"?/,
    );
    if (match) {
      filename = match[1];
    } else {
      filename = contentDisposition
        .split('filename=')[1]
        .split(';')[0]
        .replace(/["']/g, '')
        .trim();
    }
  }

  return { blob, filename };
}
