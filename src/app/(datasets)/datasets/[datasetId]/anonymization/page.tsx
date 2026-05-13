import AnonymizationForm from "./AnonymizationForm";
import { apiServerFetch } from "@/lib/apiServerFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

type Params = Promise<{ datasetId: string }>;

export default async function AnonymizationPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = params.datasetId;

  let initialAlgorithms: AnonymizationAlgorithm[] = [];

  try {
    initialAlgorithms = await apiServerFetch<AnonymizationAlgorithm[]>("/api/v1/anonymization/algorithms", {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    initialAlgorithms = [];
  }

  return (
    <div className="py-3 px-30">
      <AnonymizationForm initialAlgorithms={initialAlgorithms} initialDatasetId={datasetId} />
    </div>
  );
}
