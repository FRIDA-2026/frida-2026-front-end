import {
  AlertCircle,
  Loader2,
  UploadCloud,
  type LucideIcon,
} from 'lucide-react';

type InfoBoxStatus = 'uploading' | 'processing' | 'error';

interface InfoBoxProps {
  message: string;
  status: InfoBoxStatus;
}

const STATUS_CONFIG: Record<
  InfoBoxStatus,
  { className: string; Icon: LucideIcon }
> = {
  uploading: { className: 'bg-blue-100 text-blue-700', Icon: UploadCloud },
  processing: { className: 'bg-amber-100 text-amber-700', Icon: Loader2 },
  error: { className: 'bg-red-100 text-red-700', Icon: AlertCircle },
};

export default function InfoBox({ message, status }: InfoBoxProps) {
  const { className, Icon } = STATUS_CONFIG[status];

  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${className}`}
    >
      <Icon
        className={`h-4 w-4 ${status === 'processing' ? 'animate-spin' : ''}`}
      />
      <span>{message}</span>
    </div>
  );
}
