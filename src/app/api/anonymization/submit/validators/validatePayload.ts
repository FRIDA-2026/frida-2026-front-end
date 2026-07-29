import { NextResponse } from 'next/server';

function errorResponse(message: string, status = 400) {
  return {
    isValid: false,
    response: NextResponse.json({ message }, { status }),
  };
}

function isNonEmptyString(value: FormDataEntryValue | null): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function isValidFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

function isInvalidPositiveInteger(value: string): boolean {
  const num = Number(value);
  return !Number.isInteger(num) || num <= 0;
}

function parseColumns(columnsRaw: string): string[] | null {
  try {
    const parsed = JSON.parse(columnsRaw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function validatePayload(
  datasetIdRaw: FormDataEntryValue | null,
  algorithmRaw: FormDataEntryValue | null,
  columnsRaw: FormDataEntryValue | null,
  fileRaw: FormDataEntryValue | null,
): {
  isValid: boolean;
  response?: ReturnType<typeof NextResponse.json>;
  parsedData?: { datasetId: number; selectedColumns: string[] };
} {
  if (!isNonEmptyString(datasetIdRaw)) {
    return errorResponse('Dataset ID is required.');
  }
  if (!isNonEmptyString(algorithmRaw)) {
    return errorResponse('Algorithm is required.');
  }
  if (!isNonEmptyString(columnsRaw)) {
    return errorResponse('Columns are required.');
  }
  if (!isValidFile(fileRaw)) {
    return errorResponse('CSV file is required.');
  }

  if (isInvalidPositiveInteger(datasetIdRaw)) {
    return errorResponse('Dataset ID must be a positive integer.');
  }

  const selectedColumns = parseColumns(columnsRaw);
  if (selectedColumns === null) {
    return errorResponse('Invalid columns payload.');
  }

  const datasetId = Number(datasetIdRaw);
  return {
    isValid: true,
    parsedData: { datasetId, selectedColumns },
  };
}
