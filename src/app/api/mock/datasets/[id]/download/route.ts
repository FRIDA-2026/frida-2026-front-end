import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const FIXTURES_DIR = resolve(process.cwd(), 'tests/e2e/fixtures');

const MIME_TYPES: Record<string, string> = {
  csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  json: 'application/json',
  parquet: 'application/octet-stream',
};

export async function GET(_request: Request) {
  const url = new URL(_request.url);
  const format = url.searchParams.get('format') || 'csv';
  const mime = MIME_TYPES[format] || 'application/octet-stream';

  try {
    const filePath = resolve(FIXTURES_DIR, `sample.${format}`);
    const buffer = readFileSync(filePath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Content-Disposition': `attachment; filename="sample.${format}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: `Fixture not found for format: ${format}` },
      { status: 404 },
    );
  }
}
