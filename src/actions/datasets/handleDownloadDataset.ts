'use client';

import { FileFormat } from '@/models/dataset/DatasetFileFormats';
import type { DownloadState } from '@/models/states/DownloadState';
import { downloadDatasetService } from '@/services/dataset/DownloadDatasetService';

export const downloadDatasetAction = async (
  datasetId: number,
  fileFormat: FileFormat,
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
    return {
      type: 'fail',
      error: 'Failed to download the dataset. Please try again.',
      timestamp: Date.now(),
    };
  }
};
