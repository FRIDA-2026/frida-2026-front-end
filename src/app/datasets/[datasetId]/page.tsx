import DatasetView from '@/components/pages/datasets/view/DatasetView';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { getDatasetFormatsService } from '@/services/dataset/getDatasetFormatsService';
import { notFound } from 'next/navigation';

export default async function DatasetPage(props: {
  params: Promise<{ datasetId: string }>;
}) {
  const params = await props.params;
  const datasetId = Number(params.datasetId);

  if (!Number.isInteger(datasetId) || datasetId <= 0) return notFound();

  const [dataset, formats] = await Promise.all([
    getDatasetById(datasetId),
    getDatasetFormatsService(),
  ]);

  if (dataset) {
    return (
      <DatasetView
        dataset={dataset}
        allowedDownloadFormats={formats.download}
      />
    );
  } else {
    return notFound();
  }
}
