import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { SAMPLE_COLUMNS } from './fixtures/schema';

const FIXTURES_DIR = resolve(process.cwd(), 'tests/e2e/fixtures');

const CSV_BUFFER = readFileSync(resolve(FIXTURES_DIR, 'sample.csv'));
const XLSX_BUFFER = readFileSync(resolve(FIXTURES_DIR, 'sample.xlsx'));

test.use({ storageState: { cookies: [], origins: [] } });

const MIME_TYPES: Record<string, string> = {
  csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  json: 'application/json',
  parquet: 'application/octet-stream',
};

const FORMATS = ['csv', 'xlsx', 'json', 'parquet'] as const;

// ── Mock upload: each format ─────────────────────────────────────────

test.describe('Mock upload API', () => {
  for (const format of FORMATS) {
    test(`POST /api/mock/datasets/1/upload — ${format}`, async ({
      request,
    }) => {
      const buffer = readFileSync(resolve(FIXTURES_DIR, `sample.${format}`));

      const res = await request.post('/api/mock/datasets/1/upload', {
        multipart: {
          file: {
            name: `sample.${format}`,
            mimeType: MIME_TYPES[format],
            buffer,
          },
        },
      });

      expect(res.status()).toBe(200);
      const json = await res.json();

      expect(json.dataset_id).toBe('1');
      expect(json.format).toBe(format);
      expect(json.total_rows).toBe(10);
      expect(json.total_columns).toBe(SAMPLE_COLUMNS.length);

      const cols: typeof SAMPLE_COLUMNS = json.columns;
      expect(cols).toHaveLength(SAMPLE_COLUMNS.length);

      for (let i = 0; i < SAMPLE_COLUMNS.length; i++) {
        expect(cols[i].name).toBe(SAMPLE_COLUMNS[i].name);
        expect(cols[i].dtype).toBe(SAMPLE_COLUMNS[i].dtype);
      }

      expect(json.preview_rows).toBeDefined();
      expect(json.preview_rows.length).toBeGreaterThan(0);
    });
  }
});

// ── Mock download: each format ───────────────────────────────────────

test.describe('Mock download API', () => {
  for (const format of FORMATS) {
    test(`GET /api/mock/datasets/1/download?format=${format}`, async ({
      request,
    }) => {
      const res = await request.get(
        `/api/mock/datasets/1/download?format=${format}`,
      );

      expect(res.status()).toBe(200);
      expect(res.headers()['content-type'] || '').toContain(MIME_TYPES[format]);
      expect(res.headers()['content-disposition'] || '').toContain(
        `sample.${format}`,
      );

      const body = await res.body();
      expect(body.length).toBeGreaterThan(0);
    });
  }
});

// ── Format validation: accepted variations and rejections ────────────

test.describe('Format validation', () => {
  const SAMPLE_SIZE = SAMPLE_COLUMNS.length;

  test('accepts .xls (same parser as .xlsx)', async ({ request }) => {
    const res = await request.post('/api/mock/datasets/1/upload', {
      multipart: {
        file: {
          name: 'sample.xls',
          mimeType: 'application/vnd.ms-excel',
          buffer: XLSX_BUFFER,
        },
      },
    });
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.format).toBe('xls');
    expect(json.total_columns).toBe(SAMPLE_SIZE);
  });

  test('accepts .xlsm (same parser as .xlsx)', async ({ request }) => {
    const res = await request.post('/api/mock/datasets/1/upload', {
      multipart: {
        file: {
          name: 'sample.xlsm',
          mimeType: 'application/vnd.ms-excel.sheet.macroEnabled',
          buffer: XLSX_BUFFER,
        },
      },
    });
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.format).toBe('xlsm');
    expect(json.total_columns).toBe(SAMPLE_SIZE);
  });

  test('accepts .tsv (delimiter-auto-detected)', async ({ request }) => {
    const tsvContent = ['id\tname', '1\tAlice', '2\tBob'].join('\n');
    const res = await request.post('/api/mock/datasets/1/upload', {
      multipart: {
        file: {
          name: 'sample.tsv',
          mimeType: 'text/tab-separated-values',
          buffer: Buffer.from(tsvContent),
        },
      },
    });
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.format).toBe('tsv');
    expect(json.total_columns).toBe(2);
    expect(json.columns[0].name).toBe('id');
    expect(json.columns[1].name).toBe('name');
    expect(json.total_rows).toBe(2);
  });

  const INVALID_EXTS = [
    { ext: 'pdf', mime: 'application/pdf' },
    { ext: 'zip', mime: 'application/zip' },
    {
      ext: 'docx',
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
    { ext: 'exe', mime: 'application/octet-stream' },
    { ext: 'png', mime: 'image/png' },
  ];

  for (const { ext, mime } of INVALID_EXTS) {
    test(`rejects .${ext}`, async ({ request }) => {
      const res = await request.post('/api/mock/datasets/1/upload', {
        multipart: {
          file: { name: `data.${ext}`, mimeType: mime, buffer: CSV_BUFFER },
        },
      });
      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('Unsupported');
    });
  }

  test('rejects file with no extension', async ({ request }) => {
    const res = await request.post('/api/mock/datasets/1/upload', {
      multipart: {
        file: { name: 'README', mimeType: 'text/plain', buffer: CSV_BUFFER },
      },
    });
    expect(res.status()).toBe(400);
  });

  test('rejects request without file', async ({ request }) => {
    const res = await request.post('/api/mock/datasets/1/upload', {
      multipart: {},
    });
    expect(res.status()).toBe(400);
  });
});
