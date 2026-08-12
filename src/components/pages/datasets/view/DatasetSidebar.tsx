'use client';

import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import { resolveDisplayMethod } from '@/lib/utils';
import { DeleteDatasetButton } from '../DeleteDatasetButton';
import { startTransition, useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { deleteDatasetAction } from '@/actions/datasets/handleDeleteDataset';
import { downloadDatasetAction } from '@/actions/datasets/handleDownloadDataset';
import type { DeleteState } from '@/models/states/DeleteState';
import type { DownloadState } from '@/models/states/DownloadState';
import { FormSelect } from '@/components/ui/form';

type Props = {
  dataset: GetDatasetResponse;
  isOwner: boolean;
};

const initialDeleteState: DeleteState = { type: 'idle' };
const initialDownloadState: DownloadState = { type: 'idle' };

export default function DatasetSidebar({ dataset, isOwner }: Props) {
  const FILE_FORMAT_OPTIONS = [
    { label: 'CSV', value: 'csv' },
    { label: 'JSON', value: 'json' },
    { label: 'Excel', value: 'xlsx' },
    { label: 'PARQUET', value: 'parquet' },
    { label: 'SQLite', value: 'sqlite' },
  ];

  const displayMethod = resolveDisplayMethod(dataset);

  const [downloadState, downloadFormAction, isDownloading] = useActionState(
    downloadDatasetAction.bind(null, dataset.id),
    initialDownloadState,
  );

  const [deleteState, deleteAction, isDeleting] = useActionState(
    (state: DeleteState, payload: string) =>
      deleteDatasetAction(dataset.id, state, payload),
    initialDeleteState,
  );

  const [fileFormat, setFileFormat] = useState<string>('csv');
  const fileFormatLabel =
    FILE_FORMAT_OPTIONS.find((option) => option.value === fileFormat)?.label ??
    fileFormat;

  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    if (downloadState.type === 'success') {
      toast.success(downloadState.message);
    } else if (downloadState.type === 'fail') {
      toast.error(downloadState.error);
    }
  }, [downloadState, toast]);

  useEffect(() => {
    if (deleteState.type === 'success') {
      toast.success(deleteState.message || 'Dataset deleted.');
      router.push('/datasets');
      router.refresh();
    } else if (deleteState.type === 'fail') {
      toast.error(deleteState.error || 'Failed to delete dataset.');
    }
  }, [deleteState, toast, router]);

  const statusConfig: Record<string, { label: string; color: string }> = {
    [DatasetStatus.metadata_only]: {
      label: 'Metadata Only',
      color: 'bg-yellow-100 text-yellow-700',
    },
    [DatasetStatus.uploaded]: {
      label: 'Uploaded',
      color: 'bg-purple-100 text-purple-700',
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
            action={downloadFormAction}
            className="space-y-3 pt-2 border-t border-border"
          >
            <div className="mt-2 mb-4">
              <FormSelect
                name="format"
                label="Format:"
                options={[
                  { label: 'CSV', value: 'csv' },
                  { label: 'JSON', value: 'json' },
                  { label: 'Excel', value: 'xlsx' },
                  { label: 'PARQUET', value: 'parquet' },
                  { label: 'SQLite', value: 'sqlite' },
                ]}
                value={fileFormat}
                onValueChange={(value) => setFileFormat(value)}
                placeholder="CSV"
                orientation="horizontal"
              />
            </div>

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
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Preparing...
                </span>
              ) : (
                `Download ${fileFormatLabel}`
              )}
            </button>
          </form>
        )}

        {(dataset.status === DatasetStatus.metadata_only ||
          dataset.status === DatasetStatus.uploaded) && (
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
