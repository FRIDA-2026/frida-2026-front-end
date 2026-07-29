import Papa from 'papaparse';
import parquet from 'parquetjs';
import * as XLSX from 'xlsx';

export async function parseCSVBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const text = buffer.toString('utf-8');
  const result = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return {
    headers: result.meta.fields ?? [],
    rows: result.data as Record<string, unknown>[],
  };
}

export async function parseXLSXBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
  });
  return {
    headers: json.length ? Object.keys(json[0]) : [],
    rows: json,
  };
}

export async function parseJSONBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const text = buffer.toString('utf-8');
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { headers: [], rows: [] };
  }
  return {
    headers: Object.keys(parsed[0]),
    rows: parsed as Record<string, unknown>[],
  };
}

export async function parseParquetBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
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
  const headers = metadata.schema.slice(1).map((s) => s.name);
  const reader = new ParquetReader(metadata, envelope);
  const cursor = reader.getCursor();
  const rows: Record<string, unknown>[] = [];
  let row: Record<string, unknown> | null;
  while ((row = await cursor.next())) {
    rows.push(row);
  }
  await reader.close();

  return {
    headers,
    rows:
      rows.length > 0
        ? rows.map((r) => {
            for (const h of headers) {
              if (!(h in r)) r[h] = null;
            }
            return r;
          })
        : [],
  };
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
