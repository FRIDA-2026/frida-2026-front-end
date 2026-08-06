import DatasetView from '@/components/pages/datasets/view/DatasetView';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { notFound } from 'next/navigation';

export default async function DatasetPage(props: {
  params: Promise<{ datasetId: string }>;
}) {
  const params = await props.params;
  const datasetId = Number(params.datasetId);

  if (!Number.isInteger(datasetId) || datasetId <= 0) return notFound();

  const dataset: GetDatasetResponse | null = await getDatasetById(datasetId);

  if (dataset) return <DatasetView dataset={dataset} />;
  else return notFound();
}
