import { notFound } from "next/navigation";
import DatasetDownloadView from "@/components/pages/datasets/download/DatasetDownloadView";
import type { GetDatasetResponse } from "@/models/dataset/GetDatasetResponse";
import { getDatasetById } from "@/services/dataset/getDatasetById";

type Params = Promise<{ datasetId: string }>;

export default async function DatasetDownloadPage(props: { params: Params }) {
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
    <div className="py-3 px-30 max-w-7xl mx-auto">
      <DatasetDownloadView
        dataset={dataset as GetDatasetResponse}
        downloadHref={`/api/datasets/${datasetId}/download`}
      />
    </div>
  );
}