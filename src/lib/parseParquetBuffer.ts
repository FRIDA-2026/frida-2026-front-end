import parquet from 'parquetjs';

export function parseParquetBuffer(
  buffer: Buffer,
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const envelope = new parquet.ParquetEnvelopeReader(
    (pos: number, len: number) =>
      Promise.resolve(buffer.subarray(pos, pos + len)),
    () => Promise.resolve(),
    buffer.length,
  );

  return envelope.readHeader().then(() =>
    envelope.readFooter().then((metadata) => {
      const reader = new parquet.ParquetReader(metadata, envelope);
      const cursor = reader.getCursor();

      const rows: Record<string, unknown>[] = [];

      function pump(): Promise<Record<string, unknown>[]> {
        return cursor.next().then((row) => {
          if (row === null) return rows;
          rows.push(row);
          return pump();
        });
      }

      return pump().then(() => {
        const schema = reader.getSchema();
        const headers = schema.fieldList.map((f) => f.name);
        return reader.close().then(() => ({ headers, rows }));
      });
    }),
  );
}
