import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { useMemo } from 'react';

interface ParamDef {
  name: string;
  type: string;
  required?: boolean;
  constraints?: Record<string, number>;
}

const NUMERIC_KEYWORDS = [
  'number',
  'int',
  'integer',
  'float',
  'double',
  'decimal',
];
const INTEGER_KEYWORDS = ['int', 'integer'];

function isNumericType(type: string): boolean {
  const normalized = type.toLowerCase();
  return NUMERIC_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function isIntegerType(type: string): boolean {
  const normalized = type.toLowerCase();
  return INTEGER_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function hasNumericConstraints(
  constraints: Record<string, number> | undefined,
): boolean {
  if (!constraints) return false;
  return ['gt', 'ge', 'lt', 'le', 'min', 'max'].some(
    (key) => typeof constraints[key] === 'number',
  );
}

function isNumericParamDef(paramDef: ParamDef): boolean {
  return (
    isNumericType(paramDef.type) || hasNumericConstraints(paramDef.constraints)
  );
}

function hasAtMostTwoDecimals(value: string): boolean {
  const match = /^-?\d+(\.(\d+))?$/.exec(value);
  const decimals = match && match[2] ? match[2].length : 0;
  return decimals <= 2;
}

type Bounds = Record<string, number>;

const numericChecks = [
  { key: 'ge', ok: (n: number, limit: number) => n >= limit },
  { key: 'gt', ok: (n: number, limit: number) => n > limit },
  { key: 'le', ok: (n: number, limit: number) => n <= limit },
  { key: 'lt', ok: (n: number, limit: number) => n < limit },
  { key: 'min', ok: (n: number, limit: number) => n >= limit },
  { key: 'max', ok: (n: number, limit: number) => n <= limit },
];

function checkNumericConstraints(
  num: number,
  constraints: Bounds | undefined,
): boolean {
  if (!constraints) return true;
  for (const { key, ok } of numericChecks) {
    const limit = constraints[key];
    if (typeof limit === 'number' && !ok(num, limit)) return false;
  }
  return true;
}

function isParamWithinConstraintsForDef(
  paramDef: ParamDef,
  value: string,
): boolean {
  if (!value) return false;
  if (!isNumericParamDef(paramDef)) return true;

  const num = Number(value);
  if (!Number.isFinite(num)) return false;
  if (isIntegerType(paramDef.type) && !Number.isInteger(num)) return false;

  return checkNumericConstraints(num, paramDef.constraints);
}

const pairChecks = [
  {
    keys: ['gt', 'lt'] as ['gt', 'lt'],
    valid: (n: number, c: Bounds) => n > c.gt && n < c.lt,
    msg: (c: Bounds) => `A valid value is > ${c.gt} and < ${c.lt}`,
  },
  {
    keys: ['ge', 'le'] as ['ge', 'le'],
    valid: (n: number, c: Bounds) => n >= c.ge && n <= c.le,
    msg: (c: Bounds) => `A valid value is between ${c.ge} and ${c.le}`,
  },
  {
    keys: ['min', 'max'] as ['min', 'max'],
    valid: (n: number, c: Bounds) => n >= c.min && n <= c.max,
    msg: (c: Bounds) => `A valid value is between ${c.min} and ${c.max}`,
  },
];

function getPairError(num: number, constraints: Bounds): string | null {
  for (const { keys, valid, msg } of pairChecks) {
    const [a, b] = keys;
    const av = constraints[a];
    const bv = constraints[b];
    if (
      typeof av === 'number' &&
      typeof bv === 'number' &&
      !valid(num, constraints)
    ) {
      return msg(constraints);
    }
  }
  return null;
}

const singleChecks = [
  {
    key: 'ge',
    valid: (n: number, limit: number) => n >= limit,
    msg: (v: number) => `A valid value is at least ${v}`,
  },
  {
    key: 'gt',
    valid: (n: number, limit: number) => n > limit,
    msg: (v: number) => `A valid value is greater than ${v}`,
  },
  {
    key: 'le',
    valid: (n: number, limit: number) => n <= limit,
    msg: (v: number) => `A valid value is at most ${v}`,
  },
  {
    key: 'lt',
    valid: (n: number, limit: number) => n < limit,
    msg: (v: number) => `A valid value is less than ${v}`,
  },
  {
    key: 'min',
    valid: (n: number, limit: number) => n >= limit,
    msg: (v: number) => `A valid value is at least ${v}`,
  },
  {
    key: 'max',
    valid: (n: number, limit: number) => n <= limit,
    msg: (v: number) => `A valid value is at most ${v}`,
  },
];

function getSingleError(num: number, constraints: Bounds): string | null {
  for (const { key, valid, msg } of singleChecks) {
    const limit = constraints[key];
    if (typeof limit === 'number' && !valid(num, limit)) {
      return msg(limit);
    }
  }
  return null;
}

function getNumberFormatError(paramDef: ParamDef, num: number): string | null {
  if (!Number.isFinite(num)) {
    return `${paramDef.name} must be a valid number`;
  }
  if (isIntegerType(paramDef.type) && !Number.isInteger(num)) {
    return `${paramDef.name} must be an integer`;
  }
  return null;
}

function getNumericErrorMessage(
  paramDef: ParamDef,
  value: string,
): string | null {
  const num = Number(value);
  const formatError = getNumberFormatError(paramDef, num);
  if (formatError) return formatError;

  const constraints = paramDef.constraints ?? {};
  const error =
    getPairError(num, constraints) ?? getSingleError(num, constraints);
  if (error) return error;

  if (!isIntegerType(paramDef.type) && !hasAtMostTwoDecimals(value)) {
    return `${paramDef.name} must have at most 2 decimal places`;
  }

  return null;
}

function buildParamErrorMessage(
  paramDef: ParamDef | undefined,
  value: string | undefined,
): string | null {
  if (!paramDef) return null;
  if (paramDef.required && !value?.trim()) {
    return `${paramDef.name} is mandatory`;
  }
  if (value && isNumericParamDef(paramDef)) {
    return getNumericErrorMessage(paramDef, value);
  }
  return null;
}

function formatMinMaxRange(constraints: Record<string, number>): string | null {
  if (
    typeof constraints.min === 'number' &&
    typeof constraints.max === 'number'
  ) {
    return `${constraints.min} - ${constraints.max}`;
  }
  if (typeof constraints.min === 'number') return `>= ${constraints.min}`;
  if (typeof constraints.max === 'number') return `<= ${constraints.max}`;
  return null;
}

function formatConstraintRangeForDef(paramDef: ParamDef): string | null {
  if (!isNumericParamDef(paramDef)) return null;
  const constraints = paramDef.constraints ?? {};
  const parts: string[] = [];
  if (typeof constraints.ge === 'number') parts.push(`>= ${constraints.ge}`);
  if (typeof constraints.gt === 'number') parts.push(`> ${constraints.gt}`);
  if (typeof constraints.le === 'number') parts.push(`<= ${constraints.le}`);
  if (typeof constraints.lt === 'number') parts.push(`< ${constraints.lt}`);
  if (parts.length) return parts.join(' and ');
  return formatMinMaxRange(constraints);
}

function formatPlaceholderFromBounds(
  constraints: Record<string, number>,
): string | null {
  if (
    typeof constraints.gt === 'number' &&
    typeof constraints.lt === 'number'
  ) {
    return `Ex.: > ${constraints.gt} and < ${constraints.lt}`;
  }
  if (
    typeof constraints.ge === 'number' &&
    typeof constraints.le === 'number'
  ) {
    return `Ex.: ${constraints.ge} to ${constraints.le}`;
  }
  if (typeof constraints.ge === 'number')
    return `Ex.: ${constraints.ge} or more`;
  if (typeof constraints.gt === 'number') {
    return `Ex.: greater than ${constraints.gt}`;
  }
  if (typeof constraints.le === 'number')
    return `Ex.: ${constraints.le} or less`;
  if (typeof constraints.lt === 'number')
    return `Ex.: less than ${constraints.lt}`;
  return null;
}

function formatPlaceholderFromMinMax(
  constraints: Record<string, number>,
): string | null {
  if (
    typeof constraints.min === 'number' &&
    typeof constraints.max === 'number'
  ) {
    return `Ex.: ${constraints.min} to ${constraints.max}`;
  }
  if (typeof constraints.min === 'number')
    return `Ex.: ${constraints.min} or more`;
  if (typeof constraints.max === 'number')
    return `Ex.: ${constraints.max} or less`;
  return null;
}

function formatParamPlaceholderForDef(paramDef: ParamDef): string {
  if (!isNumericParamDef(paramDef)) return `Enter ${paramDef.name}`;
  const constraints = paramDef.constraints ?? {};
  return (
    formatPlaceholderFromBounds(constraints) ??
    formatPlaceholderFromMinMax(constraints) ??
    'Ex.: 0.5'
  );
}

interface UseParameterValidationProps {
  selectedAlgorithm: AnonymizationAlgorithm | undefined;
  params: Record<string, string>;
}

export function useParameterValidation({
  selectedAlgorithm,
  params,
}: UseParameterValidationProps) {
  const getParamDef = (paramName: string): ParamDef | undefined =>
    selectedAlgorithm?.params.find((p) => p.name === paramName) as
      | ParamDef
      | undefined;

  return useMemo(
    () => ({
      isNumericParam: (paramName: string) => {
        const paramDef = getParamDef(paramName);
        return paramDef ? isNumericParamDef(paramDef) : false;
      },
      isParamWithinConstraints: (paramName: string) => {
        const paramDef = getParamDef(paramName);
        const value = params[paramName];
        if (!paramDef) return true;
        if (!value) return false;
        return isParamWithinConstraintsForDef(paramDef, value);
      },
      getParamErrorMessage: (paramName: string) => {
        const paramDef = getParamDef(paramName);
        return buildParamErrorMessage(paramDef, params[paramName]);
      },
      formatConstraintRange: (paramName: string) => {
        const paramDef = getParamDef(paramName);
        return paramDef ? formatConstraintRangeForDef(paramDef) : null;
      },
      formatParamPlaceholder: (paramName: string) => {
        const paramDef = getParamDef(paramName);
        return paramDef ? formatParamPlaceholderForDef(paramDef) : paramName;
      },
      shouldShowParamError: (
        paramName: string,
        touchedFields: Set<string>,
        submitAttempted: boolean,
      ) => touchedFields.has(paramName) || submitAttempted,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedAlgorithm, params],
  );
}
