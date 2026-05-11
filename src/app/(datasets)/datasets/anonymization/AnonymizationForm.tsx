'use client'
import { useState } from "react";
import DatasetUploader from "@/components/dataset/DatasetUploader";
import ItemContainer from "@/components/pages/datasets/create/ItemContainer";

export default function AnonymizationForm() {
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [algorithm, setAlgorithm] = useState("");
  const [params, setParams] = useState<Record<string, string>>({});

  const requiredParamKeys =
    algorithm === "k-anonymity"
      ? ["k"]
      : algorithm === "l-diversity"
        ? ["l"]
        : [];

  const canSave =
    columns.length > 0 &&
    selectedColumns.length > 0 &&
    algorithm.length > 0 &&
    requiredParamKeys.every((key) => params[key]?.trim());

  const hasColumns = columns.length > 0;
  const canChooseAlgorithm = selectedColumns.length > 0;
  const canEditParams = canChooseAlgorithm && algorithm.length > 0;

  function handleColumnsExtracted(extractedColumns: string[]) {
    setColumns(extractedColumns);
    setSelectedColumns([]);
    setAlgorithm("");
    setParams({});
  }

  function toggleSelectedColumn(column: string) {
    setSelectedColumns((current) =>
      current.includes(column)
        ? current.filter((item) => item !== column)
        : [...current, column]
    );
  }

  function handleAlgorithmChange(value: string) {
    setAlgorithm(value);

    if (value === "k-anonymity") {
      setParams({ k: "" });
      return;
    }

    if (value === "l-diversity") {
      setParams({ l: "" });
      return;
    }

    setParams({});
  }

  function handleSave() {
    if (!canSave) return;

    console.log({
      columns,
      selectedColumns,
      algorithm,
      params,
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <p className="font-semibold">Selecione arquivo</p>
        <DatasetUploader onColumnsExtracted={handleColumnsExtracted} />
      </section>

      <section className="flex flex-col rounded-2xl border border-slate-400 p-6 gap-5">
        <p className="font-semibold bg-slate-200 rounded-t-2xl -mx-6 -mt-6 px-6 py-5">
          Colunas para Anonimização
        </p>

        <p className="text-sm text-slate-600">
          Selecione as colunas que devem ser incluídas na anonimização.
        </p>

        {hasColumns ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "0.75rem",
            }}
          >
            {columns.map((column) => {
              const checked = selectedColumns.includes(column);

              return (
                <label
                  key={column}
                  className={`flex items-center gap-3 rounded-md px-3 py-3 text-sm transition cursor-pointer ${
                    checked
                      ? "bg-slate-200 text-slate-900"
                      : "bg-white text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSelectedColumn(column)}
                    className="accent-[#1e6eb4]"
                  />
                  <span className="truncate">{column}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Faça o upload de um CSV para que as colunas apareçam aqui.
          </p>
        )}
      </section>

      <section
        className="flex flex-col gap-3 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm"
        title={!canChooseAlgorithm ? "Selecione ao menos uma coluna para liberar" : ""}
      >
        <div>
          <p className="text-base font-semibold text-slate-900">
            Algoritmo de anonimização
          </p>
        </div>

        <select
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          value={algorithm}
          onChange={(e) => handleAlgorithmChange(e.target.value)}
          disabled={!canChooseAlgorithm}
          title={!canChooseAlgorithm ? "Selecione ao menos uma coluna para liberar" : ""}
        >
          <option value="">Selecione</option>
          <option value="k-anonymity">K-Anonymity</option>
          <option value="l-diversity">L-Diversity</option>
        </select>
      </section>

      <section
        className="flex flex-col gap-3 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm"
        title={!canEditParams ? "Selecione colunas e um algoritmo para editar" : ""}
      >
        <div>
          <p className="text-base font-semibold text-slate-900">Parâmetros</p>
        </div>

        {algorithm ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.keys(params).map((key) => (
              <input
                key={key}
                type="number"
                placeholder={key}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                value={params[key]}
                onChange={(e) =>
                  setParams({
                    ...params,
                    [key]: e.target.value,
                  })
                }
                disabled={!canEditParams}
                title={!canEditParams ? "Selecione colunas e um algoritmo para editar" : ""}
              />
            ))}

            {!Object.keys(params).length ? (
              <p className="text-sm text-slate-500 sm:col-span-2">
                Nenhum parâmetro disponível para este algoritmo.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-500">
            Selecione um algoritmo para ver os parâmetros.
          </div>
        )}
      </section>

      <div className="flex items-center justify-end pt-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className={
            canSave
              ? "rounded-xl bg-[#005FC9] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#004EB5] hover:shadow-lg"
              : "cursor-not-allowed rounded-xl bg-slate-400 px-6 py-3 font-semibold text-white"
          }
        >
          Salvar anonimização
        </button>
      </div>
    </div>
  );
}