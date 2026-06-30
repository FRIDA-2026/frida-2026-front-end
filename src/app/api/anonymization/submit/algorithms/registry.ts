import { NextResponse } from "next/server";
import type { ZodType } from "zod";

import { proportionalSchema } from "@/schemas/anonymization/proportionalSchema";
import { structureAwareSchema } from "@/schemas/anonymization/structureAwareSchema";
import { kAnonymitySchema } from "@/schemas/anonymization/kAnonymitySchema";
import { differentialPrivacySchema } from "@/schemas/anonymization/differentialPrivacySchema";

import {
  runProportionalAnonymizationRequest,
  runStructureAwareAnonymizationRequest,
  runKAnonymityRequest,
  runDifferentialPrivacyRequest,
} from "@/services/dataset/AnonymizationService";

type ValidationResult = {
  isValid: boolean;
  response?: ReturnType<typeof NextResponse.json>;
};

type Handler = {
  name: string;
  validateLocal: (params: Record<string, number>) => ValidationResult;
  run: (
    datasetId: number,
    file: File,
    selectedColumns: string[],
    params: Record<string, number>
  ) => Promise<any>;
};

function validate(
  schema: ZodType,
  params: Record<string, number>
): ValidationResult {
  const result = schema.safeParse(params);

  if (!result.success) {
    return {
      isValid: false,
      response: NextResponse.json(
        {
          message: result.error.issues[0]?.message ?? "Invalid parameters.",
        },
        { status: 400 }
      ),
    };
  }

  return { isValid: true };
}

const handlers: Record<string, Handler> = {
  proportional: {
    name: "proportional",
    validateLocal: (params) => validate(proportionalSchema, params),
    run: async (datasetId, file, selectedColumns, params) =>
      runProportionalAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        alpha: params.alpha,
      }),
  },

  structure_aware: {
    name: "structure_aware",
    validateLocal: (params) => validate(structureAwareSchema, params),
    run: async (datasetId, file, selectedColumns, params) =>
      runStructureAwareAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        p: params.p,
        q: params.q,
      }),
  },

  k_anonymity: {
    name: "k_anonymity",
    validateLocal: (params) => validate(kAnonymitySchema, params),
    run: async (datasetId, file, selectedColumns, params) =>
      runKAnonymityRequest(datasetId, {
        file,
        columns: selectedColumns,
        k: params.k,
      }),
  },

  differential_privacy: {
    name: "differential_privacy",
    validateLocal: (params) => validate(differentialPrivacySchema, params),
    run: async (datasetId, file, selectedColumns, params) =>
      runDifferentialPrivacyRequest(datasetId, {
        file,
        columns: selectedColumns,
        epsilon: params.epsilon,
      }),
  },
};

export function getHandler(algorithm: string): Handler | undefined {
  return handlers[algorithm];
}

export const algorithmNames = Object.keys(handlers);