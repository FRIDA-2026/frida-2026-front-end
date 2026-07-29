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

  interface ParquetSchemaField {
    name: string;
  }

  interface ParquetMetadata {
    schema: ParquetSchemaField[];
  }

  interface ParquetEnvelopeReaderInstance {
    readHeader(): Promise<void>;
    readFooter(): Promise<ParquetMetadata>;
  }

  interface ParquetEnvelopeReaderConstructor {
    new (
      readFn: (pos: number, len: number) => Promise<Buffer>,
      closeFn: () => Promise<void>,
      fileSize: number,
    ): ParquetEnvelopeReaderInstance;
  }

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
    ParquetEnvelopeReader: ParquetEnvelopeReaderConstructor;
    ParquetReader: {
      openBuffer(buffer: Buffer): Promise<ParquetReaderInstance>;
      new (
        metadata: ParquetMetadata,
        envelope: ParquetEnvelopeReaderInstance,
      ): ParquetReaderInstance;
    };
  }

  const statics: ParquetStatics;
  export default statics;
}
