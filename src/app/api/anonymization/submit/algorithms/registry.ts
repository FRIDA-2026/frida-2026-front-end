import { validateProportional } from "../validators/validateProportional";
import { validateStructureAware } from "../validators/validateStructureAware";
import { validateKAnonymity } from "../validators/validateKAnonymity";
import { validateDifferentialPrivacy } from "../validators/validateDifferentialPrivacy";

import {
  runProportionalAnonymizationRequest,
  runStructureAwareAnonymizationRequest,
  runKAnonymityRequest,
  runDifferentialPrivacyRequest,
} from "@/services/dataset/AnonymizationService";

type Handler = {
  name: string;
  validateLocal: (params: Record<string, number>) => { isValid: boolean; response?: any; };
  run: (datasetId: number, file: File, selectedColumns: string[], params: Record<string, number>) => Promise<any>;
};

const handlers: Record<string, Handler> = {
  proportional: {
    name: "proportional",
    validateLocal: validateProportional,
    run: async (datasetId, file, selectedColumns, params) =>
      await runProportionalAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        alpha: params.alpha,
      }),
  },

  structure_aware: {
    name: "structure_aware",
    validateLocal: validateStructureAware,
    run: async (datasetId, file, selectedColumns, params) =>
      await runStructureAwareAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        p: params.p,
        q: params.q,
      }),
  },

  k_anonymity: {
    name: "k_anonymity",
    validateLocal: validateKAnonymity,
    run: async (datasetId, file, selectedColumns, params) =>
      await runKAnonymityRequest(datasetId, {
        file,
        columns: selectedColumns,
        k: params.k,
      }),
  },

  differential_privacy: {
    name: "differential_privacy",
    validateLocal: validateDifferentialPrivacy,
    run: async (datasetId, file, selectedColumns, params) =>
      await runDifferentialPrivacyRequest(datasetId, {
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