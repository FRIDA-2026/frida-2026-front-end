"use server";

import { apiServerFetch } from "@/lib/apiServerFetch";
import { resolveAnonymizationError } from "./anonymizationError";

export async function runAnonymizationRequest(
  datasetId: number,
  algorithm: string,
  file: File,
  columns: string[],
  params: Record<string, string>
) {
  const formData = new FormData();

  formData.append("file", file);
  columns.forEach((column) => {
    formData.append("columns", column);
  });
  Object.entries(params).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  try {
    return await apiServerFetch(
      `/api/v1/anonymization/${datasetId}/${algorithm}`,
      {
        method: "POST",
        body: formData,
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );
  } catch (e) {
    resolveAnonymizationError(
      e,
      `Failed to anonymize dataset with ${algorithm} algorithm.`
    );
  }
}