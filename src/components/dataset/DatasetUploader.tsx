'use client'

import Papa from "papaparse";
import { useState } from "react";

type Props = {
  onColumnsExtracted: (columns: string[]) => void;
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

export default function DatasetUploader({ onColumnsExtracted }: Props) {
  const [error, setError] = useState("");
  const [filesInfo, setFilesInfo] = useState<FileAnalysis[]>([]);
  const [headersMatch, setHeadersMatch] = useState<boolean | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    setFilesInfo([]);
    setHeadersMatch(null);
    onColumnsExtracted([]);

    if (!e.target.files?.length) return;

    const files = Array.from(e.target.files);

    const results: FileAnalysis[] = await Promise.all(
      files.map(file =>
        new Promise<FileAnalysis>((resolve) => {
          Papa.parse(file, {
            preview: 1,
            skipEmptyLines: true,
            complete(results) {
              const headers = (results.data?.[0] as string[]) || [];

              resolve({
                name: file.name,
                headers,
                error: null
              });
            },
            error(err) {
              resolve({
                name: file.name,
                headers: [],
                error: err.message
              });
            }
          });
        })
      )
    );

    setFilesInfo(results);

    if (results.some(r => r.error)) {
      setError("Erro ao ler arquivos.");
      return;
    }

    const firstHeaders = results[0].headers;

    const allEqual = results.every(r =>
      headersAreEqual(r.headers, firstHeaders)
    );

    setHeadersMatch(allEqual);

    if (!allEqual) {
      setError("Os arquivos possuem cabeçalhos diferentes.");
      onColumnsExtracted([]);
      return;
    }

    onColumnsExtracted(firstHeaders);
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        type="file"
        accept=".csv"
        multiple
        onChange={handleFileChange}
        className="border rounded-lg p-2 w-full"
      />

      {filesInfo.map(file => (
        <p key={file.name} className="text-sm text-gray-600">
          {file.name}
        </p>
      ))}

      {headersMatch !== null && filesInfo.length > 1 && (
        <p className={headersMatch ? "text-green-600" : "text-red-600"}>
          Cabeçalhos são iguais? {headersMatch ? "SIM" : "NÃO"}
        </p>
      )}

      {error && <p className="text-red-600">{error}</p>}
    </div>
  );
}