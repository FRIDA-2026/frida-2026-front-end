import DatasetView from '@/components/pages/datasets/view/DatasetView';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { notFound } from 'next/navigation';

type Params = Promise<{ datasetId: string }>;

export default async function DatasetPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = Number(params.datasetId);

  if (!Number.isInteger(datasetId) || datasetId <= 0) {
    notFound();
  }

  const dataset = await getDatasetById(datasetId);

  if (!dataset) {
    notFound();
  }

  return (
    <div className="w-full h-full max-w-7xl">
      <DatasetView dataset={dataset as GetDatasetResponse} />
    </div>
  );
}
