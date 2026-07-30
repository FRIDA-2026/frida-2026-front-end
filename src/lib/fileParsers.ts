import Papa from 'papaparse';
import parquet from 'parquetjs';
import * as XLSX from 'xlsx';

export function parseCSVBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const text = buffer.toString('utf-8');
  const result = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return Promise.resolve({
    headers: result.meta.fields ?? [],
    rows: result.data as Record<string, unknown>[],
  });
}

export function parseXLSXBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
  });
  return Promise.resolve({
    headers: json.length ? Object.keys(json[0]) : [],
    rows: json,
  });
}

export function parseJSONBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const text = buffer.toString('utf-8');
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return Promise.resolve({ headers: [], rows: [] });
  }
  return Promise.resolve({
    headers: Object.keys(parsed[0]),
    rows: parsed as Record<string, unknown>[],
  });
}

export async function parseParquetBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const envelope = new parquet.ParquetEnvelopeReader(
    async (pos, len) => buffer.subarray(pos, pos + len),
    async () => {},
    buffer.length,
  );
  await envelope.readHeader();
  const metadata = await envelope.readFooter();
  const reader = new parquet.ParquetReader(metadata, envelope);
  const cursor = reader.getCursor();
  const rows: Record<string, unknown>[] = [];
  let row: Record<string, unknown> | null;
  while ((row = await cursor.next())) {
    rows.push(row);
  }
  const schema = reader.getSchema();
  const headers = schema.fieldList.map((f) => f.name);
  return { headers, rows };
}

export const PARSERS: Record<
  string,
  (b: Buffer) => Promise<{ headers: string[]; rows: Record<string, unknown>[] }>
> = {
  csv: parseCSVBuffer,
  tsv: parseCSVBuffer,
  xlsx: parseXLSXBuffer,
  xls: parseXLSXBuffer,
  xlsm: parseXLSXBuffer,
  json: parseJSONBuffer,
  parquet: parseParquetBuffer,
};

export const CSV_EXTS = new Set(['csv', 'tsv']);
export const XLSX_EXTS = new Set(['xlsx', 'xls', 'xlsm']);
export const ALLOWED = new Set([...CSV_EXTS, ...XLSX_EXTS, 'json', 'parquet']);
