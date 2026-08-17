'use client';

import type { DatasetFormat } from '@/models/api/contracts';
import type { DownloadState } from '@/models/states/DownloadState';
import { downloadDatasetService } from '@/services/dataset/DownloadDatasetService';

export const downloadDatasetAction = async (
  datasetId: number,
  fileFormat: DatasetFormat,
  _prevState: DownloadState,
  _formData: FormData,
): Promise<DownloadState> => {
  try {
    const { blob, filename } = await downloadDatasetService(
      datasetId,
      fileFormat,
    );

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
  } catch (err) {
    if (process.env.NODE_ENV === 'development') console.error(err);

    const error =
      err instanceof Error
        ? err.message
        : 'An unexpected error occurred. Please try again.';

    return {
      type: 'fail',
      error: error,
      timestamp: Date.now(),
    };
  }
};
