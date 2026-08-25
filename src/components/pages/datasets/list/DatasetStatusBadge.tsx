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
          className="bg-warning-bg text-warning-text hover:bg-warning/20 shadow-sm cursor-help"
        >
          Metadata Only
        </Badge>
      );
    case DatasetStatus.uploaded:
      return (
        <Badge
          title="The dataset has been uploaded and is ready for anonymization."
          className="bg-purple-100 text-purple-700 hover:bg-purple-200 shadow-sm cursor-help"
        >
          Uploaded
        </Badge>
      );
    case DatasetStatus.processing:
      return (
        <Badge
          title="The dataset is currently being anonymized. It will be available for download soon."
          className="bg-info-bg text-info-text hover:bg-info/20 shadow-sm cursor-help"
        >
          Processing
        </Badge>
      );
    case DatasetStatus.processed:
      return (
        <Badge
          title="The dataset has been successfully anonymized and is ready for download."
          className="bg-success-bg text-success-text hover:bg-success/20 shadow-sm cursor-help"
        >
          Available
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="shadow-sm bg-card/90 backdrop-blur-sm"
        >
          {status}
        </Badge>
      );
  }
}
