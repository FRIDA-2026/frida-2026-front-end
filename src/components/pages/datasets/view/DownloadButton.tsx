'use client';

interface DownloadButtonProps {
  isDownloading: boolean;
}

export function DownloadButton({ isDownloading }: DownloadButtonProps) {
  return (
    <button
      type="submit"
      disabled={isDownloading}
      className={`flex w-full items-center justify-center rounded-lg px-4 py-3 font-bold text-white shadow-md transition-colors duration-300 ease-in-out ${
        isDownloading
          ? 'bg-muted cursor-not-allowed opacity-80'
          : 'bg-brand hover:cursor-pointer hover:bg-brand-dark'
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
