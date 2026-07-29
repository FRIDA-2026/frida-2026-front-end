import { NextResponse } from 'next/server';
import Papa from 'papaparse';
import parquet from 'parquetjs';
import * as XLSX from 'xlsx';

const CSV_EXTS = new Set(['csv', 'tsv']);
const XLSX_EXTS = new Set(['xlsx', 'xls', 'xlsm']);
const ALLOWED = new Set([...CSV_EXTS, ...XLSX_EXTS, 'json', 'parquet']);

function inferDtype(values: unknown[]): 'numeric' | 'categorical' {
  const nonNull = values.filter(
    (v) => v !== null && v !== undefined && v !== '',
  );
  if (nonNull.length === 0) return 'categorical';
  const allNumeric = nonNull.every((v) => {
    if (typeof v === 'number') return !Number.isNaN(v);
    if (typeof v === 'string') return !Number.isNaN(Number(v));
    return false;
  });
  return allNumeric ? 'numeric' : 'categorical';
}

type ColumnStat = {
  name: string;
  dtype: 'numeric' | 'categorical';
  count: number;
  unique: number;
  null_count: number;
  top_values: { value: string; count: number }[];
  min_value: number | null;
  max_value: number | null;
  mean: number | null;
};

function buildColumns(
  headers: string[],
  rows: Record<string, unknown>[],
): ColumnStat[] {
  return headers.map((name) => {
    const values = rows.map((r) => r[name]);
    const nonNull = values.filter(
      (v) => v !== null && v !== undefined && v !== '',
    );
    const dtype = inferDtype(values);
    const uniqueSet = new Set(nonNull.map(String));
    const valueCounts: Record<string, number> = {};
    nonNull.forEach((v) => {
      const s = String(v);
      valueCounts[s] = (valueCounts[s] || 0) + 1;
    });
    const topValues = Object.entries(valueCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([value, count]) => ({ value, count }));

    const nums = nonNull.map(Number).filter((n) => !Number.isNaN(n));
    const min_value = nums.length ? Math.min(...nums) : null;
    const max_value = nums.length ? Math.max(...nums) : null;
    const mean = nums.length
      ? nums.reduce((a, b) => a + b, 0) / nums.length
      : null;

    return {
      name,
      dtype,
      count: rows.length,
      unique: uniqueSet.size,
      null_count: rows.length - nonNull.length,
      top_values: topValues,
      min_value: dtype === 'numeric' ? min_value : null,
      max_value: dtype === 'numeric' ? max_value : null,
      mean: dtype === 'numeric' ? mean : null,
    };
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const ext = file.name.split('.').pop()?.toLowerCase();

  if (!ext || !ALLOWED.has(ext)) {
    return NextResponse.json(
      { error: `Unsupported format: ${ext || '(none)'}` },
      { status: 400 },
    );
  }

  let headers: string[] = [];
  let rows: Record<string, unknown>[] = [];

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    if (CSV_EXTS.has(ext)) {
      const text = buffer.toString('utf-8');
      const result = Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
      });
      headers = result.meta.fields ?? [];
      rows = result.data as Record<string, unknown>[];
    } else if (XLSX_EXTS.has(ext)) {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: null,
      });
      if (json.length > 0) {
        headers = Object.keys(json[0]);
        rows = json;
      }
    } else if (ext === 'json') {
      const text = buffer.toString('utf-8');
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        headers = Object.keys(parsed[0]);
        rows = parsed as Record<string, unknown>[];
      }
    } else if (ext === 'parquet') {
      const { ParquetEnvelopeReader, ParquetReader } = parquet;
      const readFn = (pos: number, len: number) =>
        Promise.resolve(buffer.slice(pos, pos + len));
      const envelope = new ParquetEnvelopeReader(
        readFn,
        () => Promise.resolve(),
        buffer.length,
      );
      await envelope.readHeader();
      const metadata = await envelope.readFooter();
      headers = metadata.schema.slice(1).map((s) => s.name);
      const reader = new ParquetReader(metadata, envelope);
      const cursor = reader.getCursor();
      const record: Record<string, unknown>[] = [];
      let row: Record<string, unknown> | null;
      while ((row = await cursor.next())) {
        record.push(row);
      }
      await reader.close();
      if (record.length > 0) {
        rows = record.map((r) => {
          for (const h of headers) {
            if (!(h in r)) r[h] = null;
          }
          return r;
        });
      }
    }
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to parse file' },
      { status: 400 },
    );
  }

  const columns = buildColumns(headers, rows);
  const preview_rows = rows.slice(0, 5);

  return NextResponse.json({
    dataset_id: id,
    format: ext,
    total_rows: rows.length,
    total_columns: columns.length,
    columns,
    preview_rows,
  });
}
