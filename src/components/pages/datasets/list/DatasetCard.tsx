'use client';

import { deleteDatasetAction } from '@/actions/datasets/handleDeleteDataset';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { Button } from '@/components/ui/shadcn/button';
import { useAuth } from '@/contexts/AuthContext';
import { getDatasetImageUrl } from '@/lib/utils';
import { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import type { DeleteState } from '@/models/states/DeleteState';
import { Database } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useEffect } from 'react';
import { DeleteDatasetButton } from '../DeleteDatasetButton';
import { DatasetStatusBadge } from './DatasetStatusBadge';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';

interface DatasetCardProps {
  dataset: GetDatasetResponse;
}

const initialDeleteState: DeleteState = { type: 'idle' };

export function DatasetCard({ dataset }: DatasetCardProps) {
  const uploader = dataset.uploaded_by
    ? `${dataset.uploaded_by.first_name} ${dataset.uploaded_by.last_name}`
    : 'Unknown';

  const bannerImage = getDatasetImageUrl(dataset.image_url);

  const auth = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [deleteState, deleteAction, isDeleting] = useActionState(
    (state: DeleteState, payload: string) =>
      deleteDatasetAction(dataset.id, state, payload),
    initialDeleteState,
  );

  useEffect(() => {
    if (deleteState.type === 'success') {
      toast.success(deleteState.message || 'Dataset deleted successfully.');
      router.refresh();
    } else if (deleteState.type === 'fail') {
      toast.error(deleteState.error || 'Failed to delete dataset.');
    }
  }, [deleteState, toast, router]);

  return (
    <div className="flex flex-col bg-card text-card-foreground rounded-xl border border-border shadow-sm transition-shadow h-full overflow-hidden relative">
      <div className="w-full h-40 bg-muted border-b border-border relative shrink-0 flex items-center justify-center overflow-hidden">
        <div className="absolute top-3 right-3 z-7">
          <DatasetStatusBadge status={dataset.status} />
        </div>

        {bannerImage ? (
          <Image
            src={bannerImage}
            alt={`Cover of dataset ${dataset.title}`}
            fill
            className="object-cover"
            unoptimized={true}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground opacity-50">
            <Database className="h-10 w-10 mb-2" />
            <span className="text-xs font-medium uppercase tracking-wider">
              No Cover
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col grow">
        <h3
          className="font-semibold text-lg line-clamp-2 mb-2"
          title={dataset.title}
        >
          {dataset.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {dataset.abstract}
        </p>

        {dataset.keywords && dataset.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6 mt-auto">
            {dataset.keywords.map((kw, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground border border-border"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-border mt-auto gap-2">
          <div className="flex flex-col">
            <span className="text-xs sm:text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
              Registered by
            </span>
            <span
              className="text-sm font-medium truncate max-w-30"
              title={uploader}
            >
              {uploader}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {(dataset.status === DatasetStatus.metadata_only ||
              dataset.status === DatasetStatus.uploaded) && (
              <Button
                asChild
                variant="default"
                size="sm"
                className="transition-colors hover:border-brand-dark hover:bg-card bg-card border border-brand text-brand hover:text-brand-dark flex items-center gap-1"
              >
                <Link
                  href={`/datasets/${dataset.id}/anonymization`}
                  aria-label={`Upload dataset for ${dataset.title}`}
                >
                  Anonymize
                </Link>
              </Button>
            )}

            <Button
              asChild
              variant="outline"
              size="sm"
              className="transition-colors hover:bg-brand-dark bg-brand text-white hover:text-white"
            >
              <Link
                href={`/datasets/${dataset.id}`}
                aria-label={`View details for ${dataset.title}`}
              >
                Details
              </Link>
            </Button>

            {dataset.uploaded_by?.id === auth?.user?.id && (
              <DeleteDatasetButton
                datasetTitle={dataset.title}
                variant="icon"
                isPending={isDeleting}
                onConfirm={(password) =>
                  startTransition(() => deleteAction(password))
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
