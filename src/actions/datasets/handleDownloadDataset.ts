'use client';

import type { DatasetFormat } from '@/models/api/contracts';
import type { DownloadState } from '@/models/states/DownloadState';
import { downloadDatasetService } from '@/services/dataset/DownloadDatasetService';

export const downloadDatasetAction = (
  datasetId: number,
  fileFormat: DatasetFormat,
  _prevState: DownloadState,
  _formData: FormData,
): Promise<DownloadState> =>
  downloadDatasetService(datasetId, fileFormat)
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
