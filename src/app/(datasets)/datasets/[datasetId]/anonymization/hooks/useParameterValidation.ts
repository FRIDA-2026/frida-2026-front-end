import { useMemo } from "react";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

interface UseParameterValidationProps {
  selectedAlgorithm: AnonymizationAlgorithm | undefined;
  params: Record<string, string>;
}

export function useParameterValidation({
  selectedAlgorithm,
  params,
}: UseParameterValidationProps) {
  const isNumericParam = (paramName: string): boolean => {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return false;

    const normalizedType = paramDef.type.toLowerCase();
    const hasNumericKeywords = [
      "number",
      "int",
      "integer",
      "float",
      "double",
      "decimal",
    ].some((keyword) => normalizedType.includes(keyword));

    return (
      hasNumericKeywords ||
      !!paramDef.constraints?.min ||
      !!paramDef.constraints?.max ||
      ["alpha", "p", "q"].includes(paramName)
    );
  };

  const isParamWithinConstraints = (paramName: string): boolean => {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return true;

    const value = params[paramName];
    if (!value) return false;

    if (isNumericParam(paramName)) {
      const num = Number(value);
      if (!Number.isFinite(num)) return false;

      if (paramName === "alpha") {
        return num > 0 && num < 1;
      }

      if (paramName === "p" || paramName === "q") {
        return Number.isInteger(num) && num >= 0;
      }

      const min = paramDef.constraints?.min;
      const max = paramDef.constraints?.max;

      if (typeof min === "number" && num < min) return false;
      if (typeof max === "number" && num > max) return false;
    }

    return true;
  };

  const getParamErrorMessage = (paramName: string): string | null => {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return null;

    const value = params[paramName];

    if (paramDef.required && !value?.trim()) {
      return `${paramName} It is mandatory.`;
    }

    if (value && isNumericParam(paramName)) {
      const num = Number(value);

      if (!Number.isFinite(num)) {
        return `${paramName} must be a valid number.`;
      }

      if (paramName === "alpha" && !(num > 0 && num < 1)) {
        return `A valid value is greater than 0 and less than 1.`;
      }

      if ((paramName === "p" || paramName === "q") && (!Number.isInteger(num) || num < 0)) {
        return `A valid value is a non-negative integer.`;
      }

      const min = paramDef.constraints?.min;
      const max = paramDef.constraints?.max;

      if (typeof min === "number" && typeof max === "number" && (num < min || num > max)) {
        return `A valid value is between ${min} and ${max}.`;
      }

      if (typeof min === "number" && num < min) {
        return `A valid value is at least ${min}.`;
      }

      if (typeof max === "number" && num > max) {
        return `A valid value is at most ${max}.`;
      }
    }

    return null;
  };

  const formatConstraintRange = (paramName: string): string | null => {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef || !isNumericParam(paramName)) return null;

    const min = paramDef.constraints?.min;
    const max = paramDef.constraints?.max;

    if (typeof min === "number" && typeof max === "number") {
      return `${min} - ${max}`;
    }

    if (typeof min === "number") {
      return `>= ${min}`;
    }

    if (typeof max === "number") {
      return `<= ${max}`;
    }

    return null;
  };

  const formatParamPlaceholder = (paramName: string): string => {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return paramName;

    const min = paramDef.constraints?.min;
    const max = paramDef.constraints?.max;

    if (isNumericParam(paramName)) {
      if (paramName === "alpha") {
        return "Ex.: 0.5";
      }

      if (paramName === "p" || paramName === "q") {
        return "Ex.: 0";
      }

      if (typeof min === "number" && typeof max === "number") {
        return `Ex.: ${min} to ${max}`;
      }

      if (typeof min === "number") {
        return `Ex.: ${min} or more`;
      }

      if (typeof max === "number") {
        return `Ex.: ${max} or less`;
      }

      return "Ex.: 0.5";
    }

    return `Enter ${paramName}`;
  };

  const shouldShowParamError = (paramName: string, touchedFields: Set<string>, submitAttempted: boolean): boolean => {
    // Mostrar erro se o campo foi tocado (onBlur) ou se tentou enviar
    return touchedFields.has(paramName) || submitAttempted;
  };

  return useMemo(
    () => ({
      isNumericParam,
      isParamWithinConstraints,
      getParamErrorMessage,
      formatConstraintRange,
      formatParamPlaceholder,
      shouldShowParamError,
    }),
    [selectedAlgorithm, params]
  );
}
