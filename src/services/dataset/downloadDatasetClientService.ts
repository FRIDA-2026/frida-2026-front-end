export async function downloadDatasetFile(datasetId: number) {
  let response: Response;

  try {
    response = await fetch(`/api/datasets/${datasetId}/download`);
  } catch {
    throw new Error('Unable to connect to the server. Please try again later.');
  }

  if (!response.ok) {
    throw new Error('Failed to download the dataset file.');
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get('Content-Disposition');
  let filename = `dataset-${datasetId}.csv`;

  if (contentDisposition && contentDisposition.includes('filename=')) {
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

export function triggerFileDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();

  a.remove();
  window.URL.revokeObjectURL(url);
}
