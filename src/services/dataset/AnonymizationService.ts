"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

import type {
  ConfigPayload,
  ProportionalPayload,
  StructureAwarePayload,
  KAnonymityPayload,
  DifferentialPrivacyPayload,
} from "@/models/anonymization/payloads";

function resolveAnonymizationError(e: unknown, fallbackMessage: string): never {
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

async function runAnonymizationRequest(
  datasetId: number,
  algorithm: string,
  formData: FormData
) {
  try {
    return await apiServerFetch(`/api/v1/anonymization/${datasetId}/${algorithm}`, {
      method: "POST",
      body: formData,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    resolveAnonymizationError(
      e,
      `Failed to anonymize dataset with ${algorithm} algorithm.`
    );
  }
}

export async function listAnonymizationAlgorithmsRequest(): Promise<AnonymizationAlgorithm[]> {
  try {
    return await apiServerFetch<AnonymizationAlgorithm[]>(
      "/api/v1/anonymization/algorithms",
      {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );
  } catch (e) {
    resolveAnonymizationError(e, "Failed to list anonymization algorithms.");
  }
}

export async function validateAnonymizationConfigRequest(payload: ConfigPayload) {
  try {
    return await apiServerFetch("/api/v1/anonymization/anon/config", {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) {
    resolveAnonymizationError(e, "Failed to validate anonymization config.");
  }
}

export async function runProportionalAnonymizationRequest(
  datasetId: number,
  payload: ProportionalPayload
) {
  const formData = new FormData();

  formData.append("file", payload.file);
  payload.columns.forEach((column) => formData.append("columns", column));
  formData.append("alpha", String(payload.alpha));

  return runAnonymizationRequest(
    datasetId,
    "proportional",
    formData
  );
}

export async function runStructureAwareAnonymizationRequest(
  datasetId: number,
  payload: StructureAwarePayload
) {
  const formData = new FormData();

  formData.append("file", payload.file);
  payload.columns.forEach((column) => formData.append("columns", column));
  formData.append("p", String(payload.p));
  formData.append("q", String(payload.q));

  return runAnonymizationRequest(
    datasetId,
    "structure-aware",
    formData
  );
}

export async function runKAnonymityRequest(
  datasetId: number,
  payload: KAnonymityPayload
) {
  const formData = new FormData();

  formData.append("file", payload.file);
  payload.columns.forEach((column) => formData.append("columns", column));
  formData.append("k", String(payload.k));

  return runAnonymizationRequest(
    datasetId,
    "k-anonymity",
    formData
  );
}

export async function runDifferentialPrivacyRequest(
  datasetId: number,
  payload: DifferentialPrivacyPayload
) {
  const formData = new FormData();

  formData.append("file", payload.file);
  payload.columns.forEach((column) => formData.append("columns", column));
  formData.append("epsilon", String(payload.epsilon));

  return runAnonymizationRequest(
    datasetId,
    "differential-privacy",
    formData
  );
}