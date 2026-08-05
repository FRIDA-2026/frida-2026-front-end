import DatasetView from '@/components/pages/datasets/view/DatasetView';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import { notFound } from 'next/navigation';

type Params = Promise<{ datasetId: string }>;

function validateDatasetId(datasetId: number): number {
  if (!Number.isInteger(datasetId) || datasetId <= 0) {
    notFound();
  }
  return datasetId;
}

export default async function DatasetPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = validateDatasetId(Number(params.datasetId));

  let dataset: GetDatasetResponse | null;

  try {
    dataset = await getDatasetById(datasetId);
  } catch (error) {
    guardAuthError(error);
  }

  if (!dataset) {
    notFound();
  }

  return <DatasetView dataset={dataset} />;
}
