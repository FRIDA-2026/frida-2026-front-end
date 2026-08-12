import {
  CONNECTION_ERROR_MESSAGE,
  DATASET_DOWNLOAD_FAILED_MESSAGE,
} from '@/lib/http/messages';
import { FileFormat } from '@/models/dataset/DatasetFileFormats';

function extractFilename(
  contentDisposition: string | null,
  datasetId: number,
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

  return `dataset-${datasetId}.csv`;
}

export async function downloadDatasetService(
  datasetId: number,
  fileFormat: FileFormat,
) {
  let response: Response;
  try {
    response = await fetch(`/api/datasets/${datasetId}/download/${fileFormat}`);
  } catch {
    throw new Error(CONNECTION_ERROR_MESSAGE);
  }

  if (!response.ok) {
    throw new Error(DATASET_DOWNLOAD_FAILED_MESSAGE);
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get('Content-Disposition');
  const filename = extractFilename(contentDisposition, datasetId);

  return { blob, filename };
}
