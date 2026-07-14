import { NextResponse } from 'next/server';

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
  // Validate dataset_id
  if (typeof datasetIdRaw !== 'string' || !datasetIdRaw.trim()) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: 'Dataset ID is required.' },
        { status: 400 },
      ),
    };
  }

  // Validate algorithm
  if (typeof algorithmRaw !== 'string' || !algorithmRaw.trim()) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: 'Algorithm is required.' },
        { status: 400 },
      ),
    };
  }

  // Validate columns
  if (typeof columnsRaw !== 'string' || !columnsRaw.trim()) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: 'Columns are required.' },
        { status: 400 },
      ),
    };
  }

  // Validate file
  if (!(fileRaw instanceof File) || fileRaw.size === 0) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: 'CSV file is required.' },
        { status: 400 },
      ),
    };
  }

  // Parse and validate dataset_id
  const datasetId = Number(datasetIdRaw);
  if (!Number.isInteger(datasetId) || datasetId <= 0) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: 'Dataset ID must be a positive integer.' },
        { status: 400 },
      ),
    };
  }

  // Parse columns
  let selectedColumns: string[];
  try {
    const parsed = JSON.parse(columnsRaw);
    if (
      !Array.isArray(parsed) ||
      !parsed.every((c): c is string => typeof c === 'string')
    ) {
      return {
        isValid: false,
        response: NextResponse.json(
          { error: 'Invalid columns payload.' },
          { status: 400 },
        ),
      };
    }
    selectedColumns = parsed;
  } catch {
    return {
      isValid: false,
      response: NextResponse.json(
        { error: 'Invalid columns payload.' },
        { status: 400 },
      ),
    };
  }

  return {
    isValid: true,
    parsedData: { datasetId, selectedColumns },
  };
}
