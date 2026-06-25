import AnonymizationForm from "./AnonymizationForm";
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";
import { getMe } from "@/services/user/getMe";
import { getDatasetById } from "@/services/dataset/getDatasetById";
import { notFound, redirect } from "next/navigation";
import type { User } from "@/models/user";
import type { GetDatasetResponse } from "@/models/dataset/GetDatasetResponse";

type Params = Promise<{ datasetId: string }>;

export default async function AnonymizationPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = Number(params.datasetId);

  if (!Number.isInteger(datasetId) || datasetId <= 0) {
    notFound();
  }

  let currentUser: Pick<User, "id">;
  let dataset: GetDatasetResponse | null;

  try {
    [currentUser, dataset] = await Promise.all([getMe(), getDatasetById(datasetId)]);
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === "auth") {
      redirect("/login");
    }

    throw e;
  }

  if (!dataset || dataset.uploaded_by.id !== currentUser.id) {
    notFound();
  }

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
    <div className="w-full h-full max-w-7xl">
      <AnonymizationForm
        initialAlgorithms={initialAlgorithms}
        initialDatasetId={params.datasetId}
      />
    </div>
  );
}
