import AnonymizationForm from "./AnonymizationForm";
import { apiServerFetch } from "@/lib/apiServerFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

export default async function AnonymizationPage() {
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
      <AnonymizationForm initialAlgorithms={initialAlgorithms} />
    </div>
  );
}