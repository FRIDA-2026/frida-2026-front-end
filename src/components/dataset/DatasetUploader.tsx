'use client';

import Papa from 'papaparse';
import { useState } from 'react';

type Props = {
  onColumnsExtracted: (columns: string[]) => void;
  onFileSelected?: (file: File | null) => void;
  inputName?: string;
};

type FileAnalysis = {
  name: string;
  headers: string[];
  error: string | null;
};

function headersAreEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  return a.every((col, i) => col === b[i]);
}

export default function DatasetUploader({
  onColumnsExtracted,
  onFileSelected,
  inputName,
}: Props) {
  const [error, setError] = useState('');
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    onColumnsExtracted([]);
    onFileSelected?.(null);

    if (!e.target.files?.length) return;

    const files = Array.from(e.target.files);
    const first = files[0];
    onFileSelected?.(first ?? null);
    setSelectedFileName(files.map((file) => file.name).join(', '));

    if (!first) return;

    const results: FileAnalysis[] = await Promise.all(
      files.map(
        (file) =>
          new Promise<FileAnalysis>((resolve) => {
            Papa.parse(file, {
              preview: 1,
              skipEmptyLines: true,
              complete(parseResult) {
                const data = parseResult.data as string[][];
                const headers = (data?.[0] as string[]) || [];
                resolve({ name: file.name, headers, error: null });
              },
              error(err) {
                resolve({ name: file.name, headers: [], error: err.message });
              },
            });
          }),
      ),
    );

    if (results.some((result) => result.error)) {
      setError('Error reading one or more CSV files');
      onColumnsExtracted([]);
      return;
    }

    const baseHeaders = results[0]?.headers ?? [];
    const allHeadersEqual = results.every((result) =>
      headersAreEqual(result.headers, baseHeaders),
    );

    if (!allHeadersEqual) {
      setError('The selected files have different headers');
      onColumnsExtracted([]);
      return;
    }

    onColumnsExtracted(baseHeaders);
  }
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-input bg-card p-1 shadow-sm">
      <div className="flex items-center gap-3">
        <label className="inline-flex items-center gap-2 bg-card border border-input rounded-md px-3 py-1 cursor-pointer">
          <span className="text-sm text-foreground">Upload dataset</span>
          <input
            type="file"
            name={inputName}
            accept=".csv"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <span className="text-sm text-muted-foreground truncate">
          {selectedFileName ?? 'No file selected'}
        </span>
      </div>

      {error && <p className="text-destructive">{error}</p>}
    </div>
  );
}
