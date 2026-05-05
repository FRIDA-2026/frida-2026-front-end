'use client'

import { useState } from "react";
import DatasetUploader from "@/components/dataset/DatasetUploader";
import ColumnSelector from "@/components/dataset/ColumnSelector";

export default function AnonymizationPage() {
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  return (
    <div style={{ padding: "24px", maxWidth: "600px" }}>
      <h1>Anonimização de Dataset</h1>

      {/* Upload */}
      <DatasetUploader onColumnsExtracted={setColumns} />

      {/* Seleção */}
      {columns.length > 0 && (
        <ColumnSelector
          columns={columns}
          selected={selectedColumns}
          onChange={setSelectedColumns}
        />
      )}

      {/* Debug opcional */}
      {selectedColumns.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <strong>Selecionadas:</strong> {selectedColumns.join(", ")}
        </div>
      )}
    </div>
  );
}