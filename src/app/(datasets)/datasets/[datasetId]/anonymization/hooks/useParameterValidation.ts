import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { useMemo } from 'react';

interface UseParameterValidationProps {
  selectedAlgorithm: AnonymizationAlgorithm | undefined;
  params: Record<string, string>;
}

export function useParameterValidation({
  selectedAlgorithm,
  params,
}: UseParameterValidationProps) {
  const hasAtMostTwoDecimals = (value: string): boolean => {
    const match = /^-?\d+(\.(\d+))?$/.exec(value);
    const decimals = match && match[2] ? match[2].length : 0;
    return decimals <= 2;
  };

  const isNumericParam = (paramName: string): boolean => {
    const paramDef = selectedAlgorithm?.params.find(
      (p) => p.name === paramName,
    );
    if (!paramDef) return false;

    const normalizedType = paramDef.type.toLowerCase();
    const hasNumericKeywords = [
      'number',
      'int',
      'integer',
      'float',
      'double',
      'decimal',
    ].some((keyword) => normalizedType.includes(keyword));

    const constraints = paramDef.constraints ?? ({} as Record<string, number>);
    const hasRangeKeywords =
      typeof constraints.gt === 'number' ||
      typeof constraints.ge === 'number' ||
      typeof constraints.lt === 'number' ||
      typeof constraints.le === 'number' ||
      typeof constraints.min === 'number' ||
      typeof constraints.max === 'number';

    return hasNumericKeywords || hasRangeKeywords;
  };

  const isParamWithinConstraints = (paramName: string): boolean => {
    const paramDef = selectedAlgorithm?.params.find(
      (p) => p.name === paramName,
    );
    if (!paramDef) return true;

    const value = params[paramName];
    if (!value) return false;

    if (isNumericParam(paramName)) {
      const num = Number(value);
      if (!Number.isFinite(num)) return false;

      // Validate integer type
      const normalizedType = paramDef.type.toLowerCase();
      const isIntegerType = ['int', 'integer'].some((keyword) =>
        normalizedType.includes(keyword),
      );
      if (isIntegerType && !Number.isInteger(num)) return false;

      const c = paramDef.constraints ?? ({} as Record<string, number>);

      if (typeof c.ge === 'number' && !(num >= c.ge)) return false;
      if (typeof c.gt === 'number' && !(num > c.gt)) return false;
      if (typeof c.le === 'number' && !(num <= c.le)) return false;
      if (typeof c.lt === 'number' && !(num < c.lt)) return false;

      if (typeof c.min === 'number' && num < c.min) return false;
      if (typeof c.max === 'number' && num > c.max) return false;
      if (!isIntegerType && !hasAtMostTwoDecimals(value)) return false;
    }

    return true;
  };

  const getParamErrorMessage = (paramName: string): string | null => {
    const paramDef = selectedAlgorithm?.params.find(
      (p) => p.name === paramName,
    );
    if (!paramDef) return null;

    const value = params[paramName];

    if (paramDef.required && !value?.trim()) {
      return `${paramName} is mandatory.`;
    }

    if (value && isNumericParam(paramName)) {
      const num = Number(value);

      if (!Number.isFinite(num)) {
        return `${paramName} must be a valid number.`;
      }

      // Validate integer type
      const normalizedType = paramDef.type.toLowerCase();
      const isIntegerType = ['int', 'integer'].some((keyword) =>
        normalizedType.includes(keyword),
      );
      if (isIntegerType && !Number.isInteger(num)) {
        return `${paramName} must be an integer.`;
      }

      const c = paramDef.constraints ?? ({} as Record<string, number>);

      if (typeof c.gt === 'number' && typeof c.lt === 'number') {
        if (!(num > c.gt && num < c.lt))
          return `A valid value is > ${c.gt} and < ${c.lt}.`;
      }

      if (typeof c.ge === 'number' && typeof c.le === 'number') {
        if (!(num >= c.ge && num <= c.le))
          return `A valid value is between ${c.ge} and ${c.le}.`;
      }

      if (typeof c.ge === 'number' && !(num >= c.ge))
        return `A valid value is at least ${c.ge}.`;
      if (typeof c.gt === 'number' && !(num > c.gt))
        return `A valid value is greater than ${c.gt}.`;
      if (typeof c.le === 'number' && !(num <= c.le))
        return `A valid value is at most ${c.le}.`;
      if (typeof c.lt === 'number' && !(num < c.lt))
        return `A valid value is less than ${c.lt}.`;

      if (typeof c.min === 'number' && typeof c.max === 'number') {
        if (num < c.min || num > c.max)
          return `A valid value is between ${c.min} and ${c.max}.`;
      }

      if (typeof c.min === 'number' && num < c.min)
        return `A valid value is at least ${c.min}.`;
      if (typeof c.max === 'number' && num > c.max)
        return `A valid value is at most ${c.max}.`;
    }

    if (value && isNumericParam(paramName)) {
      const normalizedType = paramDef.type.toLowerCase();
      const isIntegerType = ['int', 'integer'].some((keyword) =>
        normalizedType.includes(keyword),
      );
      if (!isIntegerType && !hasAtMostTwoDecimals(value)) {
        return `${paramName} must have at most 2 decimal places.`;
      }
    }

    return null;
  };

  const formatConstraintRange = (paramName: string): string | null => {
    const paramDef = selectedAlgorithm?.params.find(
      (p) => p.name === paramName,
    );
    if (!paramDef || !isNumericParam(paramName)) return null;

    const c = paramDef.constraints ?? ({} as Record<string, number>);

    const parts: string[] = [];
    if (typeof c.ge === 'number') parts.push(`>= ${c.ge}`);
    if (typeof c.gt === 'number') parts.push(`> ${c.gt}`);
    if (typeof c.le === 'number') parts.push(`<= ${c.le}`);
    if (typeof c.lt === 'number') parts.push(`< ${c.lt}`);

    if (parts.length) return parts.join(' and ');

    if (typeof c.min === 'number' && typeof c.max === 'number') {
      return `${c.min} - ${c.max}`;
    }

    if (typeof c.min === 'number') return `>= ${c.min}`;
    if (typeof c.max === 'number') return `<= ${c.max}`;

    return null;
  };

  const formatParamPlaceholder = (paramName: string): string => {
    const paramDef = selectedAlgorithm?.params.find(
      (p) => p.name === paramName,
    );
    if (!paramDef) return paramName;

    const c = paramDef.constraints ?? ({} as Record<string, number>);

    if (isNumericParam(paramName)) {
      if (typeof c.gt === 'number' && typeof c.lt === 'number') {
        return `Ex.: > ${c.gt} and < ${c.lt}`;
      }

      if (typeof c.ge === 'number' && typeof c.le === 'number') {
        return `Ex.: ${c.ge} to ${c.le}`;
      }

      if (typeof c.ge === 'number') {
        return `Ex.: ${c.ge} or more`;
      }

      if (typeof c.gt === 'number') {
        return `Ex.: greater than ${c.gt}`;
      }

      if (typeof c.le === 'number') {
        return `Ex.: ${c.le} or less`;
      }

      if (typeof c.lt === 'number') {
        return `Ex.: less than ${c.lt}`;
      }

      if (typeof c.min === 'number' && typeof c.max === 'number') {
        return `Ex.: ${c.min} to ${c.max}`;
      }

      if (typeof c.min === 'number') {
        return `Ex.: ${c.min} or more`;
      }

      if (typeof c.max === 'number') {
        return `Ex.: ${c.max} or less`;
      }

      return 'Ex.: 0.5';
    }

    return `Enter ${paramName}`;
  };

  const shouldShowParamError = (
    paramName: string,
    touchedFields: Set<string>,
    submitAttempted: boolean,
  ): boolean => {
    // // Show error if the field was touched (onBlur) or if you try to send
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedAlgorithm, params],
  );
}
