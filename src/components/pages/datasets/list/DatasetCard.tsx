'use client';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { Button } from '@/components/ui/shadcn/button';
import { useAuth } from '@/contexts/AuthContext';
import { apiClientFetch } from '@/lib/apiClientFetch';
import { getDatasetImageUrl } from '@/lib/utils';
import { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { Database } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DatasetStatusBadge } from './DatasetStatusBadge';

interface DatasetCardProps {
  dataset: GetDatasetResponse;
}

export function DatasetCard({ dataset }: DatasetCardProps) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const uploader = dataset.uploaded_by
    ? `${dataset.uploaded_by.first_name} ${dataset.uploaded_by.last_name}`
    : 'Unknown';

  const bannerImage = getDatasetImageUrl(dataset.image_url);

  const auth = useAuth();
  const router = useRouter();
  const toast = useToast();

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);

    try {
      await apiClientFetch(`/api/datasets/${dataset.id}`, { method: 'DELETE' });
      toast.success('Dataset successfully deleted!');
      router.refresh();
    } catch {
      toast.error('Unable to delete the dataset. Try again.');
    } finally {
      setIsDeleting(false);
      setIsModalOpen(false);
    }
  };

  return (
    <div className="flex flex-col bg-card text-card-foreground rounded-xl border border-border shadow-sm  transition-shadow h-full overflow-hidden relative">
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

        <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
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
            {dataset.status === 'metadata_only' && (
              <Button
                asChild
                variant="default"
                size="sm"
                className="transition-colors hover:border-[#004EB5] hover:bg-white bg-white border border-[#005FC9] text-[#005FC9] hover:text-[#004EB5] flex items-center gap-1"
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
              className="transition-colors hover:bg-[#004EB5] bg-[#005FC9] text-white hover:text-white"
            >
              <Link
                href={`/datasets/${dataset.id}`}
                aria-label={`View details for ${dataset.title}`}
              >
                Details
              </Link>
            </Button>

            {dataset.uploaded_by.id === auth?.user?.id && (
              <Button
                size="icon"
                onClick={() => setIsModalOpen(true)}
                className="h-8 bg-[#005FC9]/20 hover:bg-[#005FC9]/40 hover:cursor-pointer transition-colors"
              >
                <Image
                  src="/misc/trash-svgrepo-com.svg"
                  alt="Delete"
                  width={18}
                  height={18}
                  className="opacity-75"
                />
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isModalOpen}
        title="Delete Dataset"
        message={`Are you sure you want to permanently delete "${dataset.title}"? All associated files will be removed.`}
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete'}
        cancelLabel="Cancel"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsModalOpen(false)}
      />
    </div>
  );
}
