'use client';

import { useToast } from '@/components/ui/toastNotification/Toast';
import { useState } from 'react';

interface DownloadButtonProps {
  datasetId: number;
}

export function DownloadButton({ datasetId }: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const toast = useToast();

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      const response = await fetch(`/api/datasets/${datasetId}/download`);

      if (!response.ok) {
        throw new Error('Falha ao baixar o arquivo.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `dataset-${datasetId}.csv`;
      if (contentDisposition && contentDisposition.includes('filename=')) {
        filename = contentDisposition
          .split('filename=')[1]
          .replace(/["']/g, '');
      }

      a.download = filename;
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Download concluded successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Error downloading the dataset. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isDownloading}
      className={`flex w-full items-center justify-center rounded-lg px-4 py-3 font-bold text-white shadow-md transition-colors duration-300 ease-in-out ${
        isDownloading
          ? 'bg-gray-400 cursor-not-allowed opacity-80'
          : 'bg-[#005FC9] hover:cursor-pointer hover:bg-[#004EB5]'
      }`}
    >
      {isDownloading ? (
        <span className="flex items-center justify-center gap-2">
          <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Preparing download...
        </span>
      ) : (
        'Download anonymized dataset'
      )}
    </button>
  );
}
