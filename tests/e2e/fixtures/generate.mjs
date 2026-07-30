import * as XLSX from 'xlsx';
import parquet from 'parquetjs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturePath = (name) => resolve(__dirname, name);

const HEADERS = [
  'id', 'name', 'age', 'salary', 'is_active', 'score', 'birth_date',
  'negatives', 'precision', 'special', 'mixed', 'all_null', 'uuid',
];

const ROWS = [
  [1, 'Alice', 30, 5000, false, 85.5, '1994-03-15', -5.5, 0.001, '  padded  ', 'abc', null, 'a1b2c3d4-1234-1234-1234-123456789abc'],
  [2, 'Bob', 45, 8000, true, 92.0, '1979-08-22', -10, 3.14159, 'tab\ttext', 123, null, 'bob-00000000-0000-0000-000000000000'],
  [3, 'Carol', 28, 3500, false, null, '1996-12-01', -2.5, 0, 'emoji 🚀', true, null, 'carol-00000000-0000-0000-000000000000'],
  [4, 'Davi', 35, 6000, true, 78.3, '1989-05-10', 0, 0.0015, '', '45.67', null, 'davi-00000000-0000-0000-000000000000'],
  [5, 'Eva', 50, 9500, false, 88.7, '1974-11-30', 100, 999999.9999, '  text  ', 0, null, 'eva-00000000-0000-0000-000000000000'],
  [6, 'Fabio', 22, 2800, true, null, '2002-07-14', -1000, 1e-10, '', false, null, 'fabio-00000000-0000-0000-000000000000'],
  [7, 'Gabi', 38, 7200, false, 95.1, '1986-09-25', -0.5, 0.5, 'João & José', 'N/A', null, 'gabi-00000000-0000-0000-000000000000'],
  [8, 'Hugo', 42, 6500, true, 82.4, '1982-04-18', 50, 0, '', null, null, 'hugo-00000000-0000-0000-000000000000'],
  [9, 'Iris', 29, 4100, false, null, '1995-01-20', -1, 100, 'trimmed', 'xyz', null, 'iris-00000000-0000-0000-000000000000'],
  [10, 'João', 55, 10500, true, 91.0, '1969-06-05', 0.5, 1, '', 999, 'restored', 'joao-00000000-0000-0000-000000000000'],
];

const xlsxData = [HEADERS, ...ROWS];
const ws = XLSX.utils.aoa_to_sheet(xlsxData);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
XLSX.writeFile(wb, fixturePath('sample.xlsx'));

const pqRows = ROWS.map((r) => ({
  id: r[0],
  name: r[1],
  age: r[2],
  salary: r[3],
  is_active: r[4],
  score: r[5],
  birth_date: r[6],
  negatives: r[7],
  precision: r[8],
  special: r[9],
  mixed: r[10] != null ? String(r[10]) : null,
  all_null: r[11],
  uuid: r[12],
}));

const schema = new parquet.ParquetSchema({
  id: { type: 'INT64' },
  name: { type: 'UTF8' },
  age: { type: 'INT64' },
  salary: { type: 'DOUBLE' },
  is_active: { type: 'BOOLEAN' },
  score: { type: 'DOUBLE', optional: true },
  birth_date: { type: 'UTF8' },
  negatives: { type: 'DOUBLE' },
  precision: { type: 'DOUBLE' },
  special: { type: 'UTF8' },
  mixed: { type: 'UTF8', optional: true },
  all_null: { type: 'UTF8', optional: true },
  uuid: { type: 'UTF8' },
});

const writer = await parquet.ParquetWriter.openFile(schema, fixturePath('sample.parquet'));
for (const row of pqRows) {
  await writer.appendRow(row);
}
await writer.close();
