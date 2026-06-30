"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

import type {
  AnonymizationPayload,
} from "@/models/anonymization/AnonymizationPayload";

function resolveAnonymizationError(
  e: unknown,
  fallbackMessage: string
): never {
  if (e instanceof ApiServerError) {
    if (e.kind === "auth") throw new Error("Not logged in");

    if (e.kind === "network") {
      throw new Error("Failed to connect to server. Try again later.");
    }

    if (e.kind === "http") {
      throw new Error(e.message || fallbackMessage);
    }
  }

  throw new Error(fallbackMessage);
}

export async function runAnonymizationRequest(
  datasetId: number,
  payload: AnonymizationPayload
) {
  const formData = new FormData();

  formData.append("file", payload.file);

  payload.columns.forEach((column) => {
    formData.append("columns", column);
  });

  Object.entries(payload.params).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  try {
    return await apiServerFetch(
      `/api/v1/anonymization/${datasetId}/${payload.algorithm}`,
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
      `Failed to anonymize dataset with ${payload.algorithm} algorithm.`
    );
  }
}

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
