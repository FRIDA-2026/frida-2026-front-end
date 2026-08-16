'use client';

import type { DatasetFormat } from '@/models/api/contracts';
import { FORMAT_LABELS } from '@/models/dataset/DatasetFormatOptions';
import type { DownloadState } from '@/models/states/DownloadState';
import { DownloadDatasetSchema } from '@/schemas/dataset/DownloadDatasetSchema';
import { downloadDatasetService } from '@/services/dataset/DownloadDatasetService';

export async function downloadDatasetAction(
  _prevState: DownloadState,
  formData: FormData,
): Promise<DownloadState> {
  const validated = DownloadDatasetSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!validated.success) {
    return {
      type: 'fail',
      error: 'Invalid input',
      timestamp: Date.now(),
    };
  }

  const { dataset_id, file_format } = validated.data;

  return downloadDatasetService(dataset_id, file_format)
    .then(({ blob, filename }): DownloadState => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      return {
        type: 'success',
        message: 'Download started successfully!',
        timestamp: Date.now(),
      };
    })
    .catch((err: unknown): DownloadState => {
      if (process.env.NODE_ENV === 'development') console.error(err);

      return {
        type: 'fail',
        error:
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred. Please try again.',
        timestamp: Date.now(),
      };
    });
}
