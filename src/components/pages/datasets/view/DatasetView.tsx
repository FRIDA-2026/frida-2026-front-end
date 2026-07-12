'use client';

import Header from '@/components/pages/datasets/create/Header';
import ItemContainer from '@/components/pages/datasets/create/ItemContainer';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { useAuth } from '@/contexts/AuthContext';
import { formatDatasetOwners, resolveDisplayMethod } from '@/lib/utils';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import DatasetPreview from './DatasetPreview';
import DatasetSidebar from './DatasetSidebar';

type Props = {
  dataset: GetDatasetResponse;
};

export default function DatasetView({ dataset }: Props) {
  const owners = formatDatasetOwners(dataset.owners);
  const displayMethod = resolveDisplayMethod(dataset);
  const auth = useAuth();

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="Dataset Details"
        description="Review the dataset metadata, status and processing details."
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-8">
          <div className="flex flex-col gap-8">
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

            <FormInputField
              name="anonymization-method"
              label="Anonymization method"
              error={false}
              value={displayMethod}
              disabled
            />
          </div>

          {dataset.status === DatasetStatus.processed && (
            <section>
              <DatasetPreview datasetId={dataset.id} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <DatasetSidebar dataset={dataset} isOwner={dataset.uploaded_by?.id === auth?.user?.id} />
        </div>
      </div>
    </div>
  );
}
