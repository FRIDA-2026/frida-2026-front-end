declare module 'parquetjs' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ParquetSchemaInstance {}

  interface ParquetCursor {
    next(): Promise<Record<string, unknown> | null>;
  }

  interface ParquetReaderInstance {
    getCursor(): ParquetCursor;
    close(): Promise<void>;
  }

  interface ParquetWriterInstance {
    appendRow(row: Record<string, unknown>): Promise<void>;
    close(): Promise<void>;
  }

  type ParquetField = { type: string; optional?: boolean } | string;

  interface ParquetStatics {
    ParquetSchema: new (
      schema: Record<string, ParquetField>,
    ) => ParquetSchemaInstance;
    ParquetWriter: {
      openFile(
        schema: ParquetSchemaInstance,
        path: string,
      ): Promise<ParquetWriterInstance>;
    };
    ParquetReader: {
      openBuffer(buffer: Buffer): Promise<ParquetReaderInstance>;
    };
  }

  const statics: ParquetStatics;
  export default statics;
}
