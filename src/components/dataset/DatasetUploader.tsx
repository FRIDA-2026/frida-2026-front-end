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
  const [error, setError] = useState<string>("");
  const [filesInfo, setFilesInfo] = useState<FileAnalysis[]>([]);
  const [headersMatch, setHeadersMatch] = useState<boolean | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    setFilesInfo([]);
    setHeadersMatch(null);
    onColumnsExtracted([]);

    if (!e.target.files || e.target.files.length === 0) return;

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

    // Se algum arquivo deu erro
    if (results.some(r => r.error)) {
      setError("Erro ao ler um ou mais arquivos.");
      return;
    }

    const firstHeaders = results[0].headers;

    const allEqual = results.every(r =>
      headersAreEqual(r.headers, firstHeaders)
    );

    setHeadersMatch(allEqual);

    if (!allEqual) {
      setError("Os arquivos possuem cabeçalhos diferentes. Envie arquivos com o mesmo formato.");
      onColumnsExtracted([]);
      return;
    }

    // Tudo certo
    onColumnsExtracted(firstHeaders);
  }

  return (
    <div style={{ marginBottom: "20px" }}>
      <h3>Upload de CSV</h3>

      <input
        type="file"
        accept=".csv"
        multiple
        onChange={handleFileChange}
      />

      {/* Lista de arquivos */}
      {filesInfo.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          {filesInfo.map(file => (
            <div key={file.name}>
              <strong>{file.name}</strong>
              {file.error && (
                <span style={{ color: "red" }}> - erro</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Status dos headers */}
      {headersMatch !== null && filesInfo.length > 1 && (
  <p style={{ color: headersMatch ? "green" : "red" }}>
    Cabeçalhos são iguais? {headersMatch ? "SIM" : "NÃO"}
  </p>
)}
      {/* Erro geral */}
      {error && (
        <p style={{ color: "red", marginTop: "10px" }}>
          {error}
        </p>
      )}
    </div>
  );
}