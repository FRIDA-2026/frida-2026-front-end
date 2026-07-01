"use server";

import { apiServerFetch } from "@/lib/apiServerFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";
import { resolveAnonymizationError } from "./anonymizationError";

export async function listAnonymizationAlgorithmsRequest(): Promise<AnonymizationAlgorithm[]> {
  try {
    return await apiServerFetch(
      "/api/v1/anonymization/algorithms",
      {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );
  } catch (e) {
    resolveAnonymizationError(
      e,
      "Failed to list anonymization algorithms."
    );
  }
}