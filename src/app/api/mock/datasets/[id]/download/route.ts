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

function readFixture(format: string): { buffer: Buffer; mime: string } {
  const filePath = resolve(FIXTURES_DIR, `sample.${format}`);
  const buffer = readFileSync(filePath);
  const mime = MIME_TYPES[format] || 'application/octet-stream';
  return { buffer, mime };
}

export function GET(request: Request) {
  const url = new URL(request.url);
  const format = url.searchParams.get('format') || 'csv';

  try {
    const { buffer, mime } = readFixture(format);

    return new NextResponse(new Uint8Array(buffer), {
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
