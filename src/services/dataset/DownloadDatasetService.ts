import {
  CONNECTION_ERROR_MESSAGE,
  DATASET_DOWNLOAD_FAILED_MESSAGE,
} from '@/lib/http/messages';
import { buildDownloadQuery } from '@/lib/http/downloadQuery';
import type { DatasetFormat } from '@/models/api/contracts';

function extractFilename(
  contentDisposition: string | null,
  datasetId: number,
  fileFormat: DatasetFormat,
): string {
  if (contentDisposition && contentDisposition.includes('filename=')) {
    // Extract just the filename token, ignore extra params like size=...
    // Also handles RFC 5987 filename* by falling back to the plain filename
    const match = contentDisposition.match(
      /filename\*?=(?:UTF-8\'\')?"?([^"';]+)"?/,
    );
    if (match) {
      return match[1];
    }
    return contentDisposition
      .split('filename=')[1]
      .split(';')[0]
      .replace(/["']/g, '')
      .trim();
  }

  return `dataset-${datasetId}.${fileFormat}`;
}

export async function downloadDatasetService(
  datasetId: number,
  fileFormat: DatasetFormat,
) {
  let response: Response;
  try {
    response = await fetch(
      `/api/datasets/${datasetId}/download${buildDownloadQuery(fileFormat)}`,
    );
  } catch {
    throw new Error(CONNECTION_ERROR_MESSAGE);
  }

  if (!response.ok) {
    throw new Error(DATASET_DOWNLOAD_FAILED_MESSAGE);
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get('Content-Disposition');
  const filename = extractFilename(contentDisposition, datasetId, fileFormat);

  return { blob, filename };
}
