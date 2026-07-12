'use client';

import { deleteDatasetAction } from '@/actions/datasets/handleDeleteDataset';
import { downloadDatasetAction } from '@/actions/datasets/handleDownloadDataset';
import Header from '@/components/pages/datasets/create/Header';
import ItemContainer from '@/components/pages/datasets/create/ItemContainer';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { useAuth } from '@/contexts/AuthContext';
import { formatDatasetOwners, resolveDisplayMethod } from '@/lib/utils';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import type { DeleteState } from '@/models/states/DeleteState';
import type { DownloadState } from '@/models/states/DownloadState';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useEffect } from 'react';
import { DeleteDatasetButton } from '../DeleteDatasetButton';
import { DownloadButton } from './DownloadButton';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import DatasetPreview from './DatasetPreview';

type Props = {
  dataset: GetDatasetResponse;
};

const initialDownloadState: DownloadState = { type: 'idle' };
const initialDeleteState: DeleteState = { type: 'idle' };

export default function DatasetView({ dataset }: Props) {
  const owners = formatDatasetOwners(dataset.owners);
  const displayMethod = resolveDisplayMethod(dataset);
  const toast = useToast();
  const auth = useAuth();
  const router = useRouter();

  const [downloadState, downloadFormAction, isDownloading] = useActionState(
    downloadDatasetAction.bind(null, dataset.id),
    initialDownloadState,
  );

  const [deleteState, deleteAction, isDeleting] = useActionState(
    (state: DeleteState, payload: string) =>
      deleteDatasetAction(dataset.id, state, payload),
    initialDeleteState,
  );

  useEffect(() => {
    if (downloadState.type === 'success') {
      toast.success(downloadState.message);
    } else if (downloadState.type === 'fail') {
      toast.error(downloadState.error);
    }
  }, [downloadState, toast]);

  useEffect(() => {
    if (deleteState.type === 'success') {
      toast.success(deleteState.message || 'Dataset deleted successfully.');
      router.push('/datasets');
      router.refresh();
    } else if (deleteState.type === 'fail') {
      toast.error(deleteState.error || 'Failed to delete dataset.');
    }
  }, [deleteState, toast, router]);

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="Dataset Details"
        description="Review the dataset metadata, status and processing details."
      />

      <form action={downloadFormAction} className="flex flex-col gap-8">
        <FormInputField
          name="title"
          label="Title"
          error={false}
          value={dataset.title}
          disabled
        />

        <FormInputField
          name="abstract"
          label="Abstract"
          error={false}
          isTextArea={true}
          value={dataset.abstract}
          disabled
        />

        <FormInputField
          name="description"
          label="Description"
          error={false}
          isTextArea={true}
          value={dataset.description}
          disabled
        />

        <ItemContainer<string>
          title="Keywords"
          items={dataset.keywords}
          renderItems={(keyword) => <p>{keyword}</p>}
          error={false}
          readOnly={true}
          itemLabel="Name"
          deleteLabel="Delete"
        />

        <ItemContainer<string>
          title="Owners"
          items={owners}
          renderItems={(owner) => <p>{owner}</p>}
          error={false}
          readOnly={true}
          itemLabel="Name"
          deleteLabel="Delete"
        />

        <div className="flex flex-col gap-8 pt-4 border-t border-border mt-2">
          <FormInputField
            name="anonymization-method"
            label="Anonymization method"
            error={false}
            value={displayMethod}
            disabled
          />

          <div className="flex flex-col sm:flex-row items-start gap-4 w-full">
            {dataset.status === DatasetStatus.metadata_only && (
              <div className="flex-1 w-full">
                <Link
                  href={`/datasets/${dataset.id}/anonymization`}
                  className="flex w-full items-center justify-center rounded-lg bg-[#005FC9] px-4 py-3 font-bold text-white shadow-md transition-colors duration-300 ease-in-out hover:cursor-pointer hover:bg-[#004EB5]"
                >
                  Upload and anonymize dataset
                </Link>
              </div>
            )}

            {dataset.status === DatasetStatus.processing && (
              <div className="flex-1 w-full">
                <button
                  disabled
                  type="button"
                  className="flex w-full items-center justify-center rounded-lg bg-gray-400 px-4 py-3 font-bold text-white shadow-md cursor-not-allowed opacity-80"
                >
                  Processing dataset... Please wait
                </button>
              </div>
            )}

            {dataset.status === DatasetStatus.processed && (
              <div className="flex-1 w-full">
                <DownloadButton isDownloading={isDownloading} />
              </div>
            )}

            {dataset.uploaded_by?.id === auth?.user?.id && (
              <DeleteDatasetButton
                datasetTitle={dataset.title}
                isPending={isDeleting}
                onConfirm={(password) =>
                  startTransition(() => deleteAction(password))
                }
                className="h-12 w-12 rounded-lg shadow-md"
                size={20}
              />
            )}
          </div>
        </div>
      </form>

      {dataset.status === DatasetStatus.processed && (
        <section className="pt-4 border-t border-border">
          <DatasetPreview datasetId={dataset.id} />
        </section>
      )}
    </div>
  );
}
