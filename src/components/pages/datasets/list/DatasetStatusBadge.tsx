import { Badge } from '@/components/ui/shadcn/badge';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';

interface DatasetStatusBadgeProps {
  status: string;
}

export function DatasetStatusBadge({ status }: DatasetStatusBadgeProps) {
  switch (status) {
    case DatasetStatus.metadata_only:
      return (
        <Badge
          title="Metadata is registered. Upload the dataset file to begin anonymization."
          className="bg-yellow-100 text-yellow-700  hover:bg-yellow-200 shadow-sm cursor-help"
        >
          Metadata Only
        </Badge>
      );
    case DatasetStatus.processing:
      return (
        <Badge
          title="The dataset is currently being anonymized. It will be available for download soon."
          className="bg-blue-100 text-blue-700  hover:bg-blue-200 shadow-sm cursor-help"
        >
          Processing
        </Badge>
      );
    case DatasetStatus.processed:
      return (
        <Badge
          title="The dataset has been successfully anonymized and is ready for download."
          className="bg-green-100 text-green-700  hover:bg-green-200 shadow-sm cursor-help"
        >
          Available
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="shadow-sm bg-white/90 backdrop-blur-sm"
        >
          {status}
        </Badge>
      );
  }
}
