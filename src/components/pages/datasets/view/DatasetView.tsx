'use client';

import { downloadDatasetAction } from '@/actions/datasets/handleDownloadDataset';
import Header from '@/components/pages/datasets/create/Header';
import ItemContainer from '@/components/pages/datasets/create/ItemContainer';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { formatDatasetOwners, resolveDisplayMethod } from '@/lib/utils';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import type { DownloadState } from '@/models/states/DownloadState';
import Link from 'next/link';
import { useActionState, useEffect } from 'react';
import { DownloadButton } from './DownloadButton';

type Props = {
  dataset: GetDatasetResponse;
};

const initialState: DownloadState = { type: 'idle' };

export default function DatasetView({ dataset }: Props) {
  const owners = formatDatasetOwners(dataset.owners);
  const displayMethod = resolveDisplayMethod(dataset);
  const toast = useToast();

  const [downloadState, formAction, isPending] = useActionState(
    downloadDatasetAction.bind(null, dataset.id),
    initialState,
  );

  useEffect(() => {
    if (downloadState.type === 'success') {
      toast.success(downloadState.message);
    } else if (downloadState.type === 'fail') {
      toast.error(downloadState.error);
    }
  }, [downloadState, toast]);

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="Dataset Details"
        description="Review the dataset metadata, status and processing details."
      />

      <form action={formAction} className="flex flex-col gap-8">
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

          {dataset.status === 'metadata_only' && (
            <div>
              <Link
                href={`/datasets/${dataset.id}/anonymization`}
                className="flex w-full items-center justify-center rounded-lg bg-[#005FC9] px-4 py-3 font-bold text-white shadow-md transition-colors duration-300 ease-in-out hover:cursor-pointer hover:bg-[#004EB5]"
              >
                Upload and anonymize dataset
              </Link>
            </div>
          )}

          {dataset.status === 'processing' && (
            <div>
              <button
                disabled
                type="button"
                className="flex w-full items-center justify-center rounded-lg bg-gray-400 px-4 py-3 font-bold text-white shadow-md cursor-not-allowed opacity-80"
              >
                Processing dataset... Please wait
              </button>
            </div>
          )}

          {dataset.status === 'processed' && (
            <div>
              <DownloadButton isDownloading={isPending} />
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
