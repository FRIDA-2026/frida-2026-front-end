'use client';

import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import { resolveDisplayMethod } from '@/lib/utils';
import { DeleteDatasetButton } from '../DeleteDatasetButton';
import {
  startTransition,
  useActionState,
  useEffect,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { deleteDatasetAction } from '@/actions/datasets/handleDeleteDataset';
import {
  downloadDatasetFile,
  triggerFileDownload,
} from '@/services/dataset/downloadDatasetClientService';
import type { DeleteState } from '@/models/states/DeleteState';
import { InlineSpinner } from '@/components/ui/InlineSpinner';

type Props = {
  dataset: GetDatasetResponse;
  isOwner: boolean;
};

const initialDeleteState: DeleteState = { type: 'idle' };

export default function DatasetSidebar({ dataset, isOwner }: Props) {
  const displayMethod = resolveDisplayMethod(dataset);

  const [isDownloading, startDownload] = useTransition();

  const [deleteState, deleteAction, isDeleting] = useActionState(
    (state: DeleteState, payload: string) =>
      deleteDatasetAction(dataset.id, state, payload),
    initialDeleteState,
  );

  const toast = useToast();
  const router = useRouter();

  function handleDownload() {
    startDownload(async () => {
      try {
        const { blob, filename } = await downloadDatasetFile(dataset.id);
        triggerFileDownload(blob, filename);
        toast.success('Download started successfully!');
      } catch (e) {
        toast.error(
          e instanceof Error
            ? e.message
            : 'Failed to download the dataset. Please try again.',
        );
      }
    });
  }

  useEffect(() => {
    if (deleteState.type === 'success') {
      toast.success(deleteState.message || 'Dataset deleted.');
      router.push('/datasets');
      router.refresh();
    } else if (deleteState.type === 'fail') {
      toast.error(deleteState.error || 'Failed to delete dataset.');
    }
  }, [deleteState, toast, router]);

  const statusConfig: Record<DatasetStatus, { label: string; color: string }> =
    {
      [DatasetStatus.metadata_only]: {
        label: 'Metadata Only',
        color: 'bg-yellow-100 text-yellow-700',
      },
      [DatasetStatus.processing]: {
        label: 'Processing',
        color: 'bg-blue-100 text-blue-700',
      },
      [DatasetStatus.processed]: {
        label: 'Available',
        color: 'bg-green-100 text-green-700',
      },
    };

  const sc = statusConfig[dataset.status] ?? {
    label: dataset.status,
    color: 'bg-gray-100 text-gray-700',
  };

  return (
    <aside className="space-y-6 sticky top-6">
      {/* Status */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <span
          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${sc.color}`}
        >
          {sc.label}
        </span>

        {dataset.anonymization_algorithm && (
          <div>
            <span className="text-xs text-muted-foreground">Method</span>
            <p className="text-sm font-medium">{displayMethod}</p>
          </div>
        )}

        {dataset.status === DatasetStatus.processed && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleDownload();
            }}
            className="space-y-3 pt-2 border-t border-border"
          >
            <button
              type="submit"
              disabled={isDownloading}
              className={`flex w-full items-center justify-center rounded-lg px-4 py-3 font-bold text-white shadow-md transition-colors ${
                isDownloading
                  ? 'bg-gray-400 cursor-not-allowed opacity-80'
                  : 'bg-[#005FC9] hover:cursor-pointer hover:bg-[#004EB5]'
              }`}
            >
              {isDownloading ? (
                <span className="flex items-center justify-center gap-2">
                  <InlineSpinner />
                  Preparing...
                </span>
              ) : (
                'Download CSV'
              )}
            </button>
          </form>
        )}

        {dataset.status === DatasetStatus.metadata_only && (
          <a
            href={`/datasets/${dataset.id}/anonymization`}
            className="flex w-full items-center justify-center rounded-lg bg-[#005FC9] px-4 py-3 font-bold text-white shadow-md transition-colors hover:bg-[#004EB5] text-sm"
          >
            Upload & Anonymize
          </a>
        )}

        {isOwner && (
          <DeleteDatasetButton
            datasetTitle={dataset.title}
            isPending={isDeleting}
            onConfirm={(password) =>
              startTransition(() => deleteAction(password))
            }
            className="w-full rounded-lg"
            size={18}
          />
        )}
      </div>
    </aside>
  );
}
