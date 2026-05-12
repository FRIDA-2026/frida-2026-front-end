'use client'
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/ui/toastNotification/Toast";
import DatasetUploader from "@/components/dataset/DatasetUploader";
import { apiClientFetch } from "@/lib/apiClientFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

type Props = {
  initialAlgorithms: AnonymizationAlgorithm[];
};

export default function AnonymizationForm({ initialAlgorithms }: Props) {
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [datasetId, setDatasetId] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [algorithm, setAlgorithm] = useState("");
  const [params, setParams] = useState<Record<string, string>>({});
  const [isPending, setIsPending] = useState(false);
  const toast = useToast();

  const selectedAlgorithm = useMemo(
    () => initialAlgorithms.find((item) => item.name === algorithm),
    [algorithm, initialAlgorithms]
  );

  const requiredParamKeys =
    selectedAlgorithm?.params
      .filter((param) => param.required)
      .map((param) => param.name) ?? [];

  const canSave =
    datasetId.trim().length > 0 &&
    !!csvFile &&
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
  }

  useEffect(() => {
    const algorithmParams =
      initialAlgorithms.find((item) => item.name === algorithm)?.params ?? [];
    const nextParams: Record<string, string> = {};

    algorithmParams.forEach((param) => {
      nextParams[param.name] = params[param.name] ?? "";
    });

    setParams(nextParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithm, initialAlgorithms]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSave) return;

    const payload = new FormData();
    payload.append("dataset_id", datasetId);
    payload.append("algorithm", algorithm);
    payload.append("columns", JSON.stringify(selectedColumns));

    if (csvFile) {
      payload.append("csv_file", csvFile);
    }

    Object.entries(params).forEach(([key, value]) => {
      payload.append(key, value);
    });

    try {
      setIsPending(true);
      await apiClientFetch<{ ok: boolean; message?: string }>("/api/anonymization/submit", {
        method: "POST",
        body: payload,
        skipContentType: true,
      });

      toast.success("Dataset anonymized successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to anonymize dataset.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={handleSubmit}>
      <section className="flex flex-col gap-3">
        <p className="font-semibold">Dataset ID *</p>
        <input
          type="number"
          min={1}
          name="dataset_id"
          value={datasetId}
          onChange={(e) => setDatasetId(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
          placeholder="Ex.: 10"
        />
      </section>

      <section className="flex flex-col gap-3">
        <p className="font-semibold">Selecione arquivo CSV *</p>
        <DatasetUploader
          inputName="csv_file"
          onColumnsExtracted={handleColumnsExtracted}
          onFileSelected={setCsvFile}
        />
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
                  title={column}
                  className={`flex items-center gap-3 rounded-md px-3 py-3 text-sm transition cursor-pointer ${
                    checked
                      ? "bg-slate-200 text-slate-900"
                      : "bg-white text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    title={column}
                    checked={checked}
                    onChange={() => toggleSelectedColumn(column)}
                    className="accent-[#1e6eb4]"
                  />
                  <span className="truncate" title={column}>{column}</span>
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
          name="algorithm"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          value={algorithm}
          onChange={(e) => handleAlgorithmChange(e.target.value)}
          disabled={!canChooseAlgorithm}
          title={!canChooseAlgorithm ? "Selecione ao menos uma coluna para liberar" : ""}
        >
          <option value="">Selecione</option>
          {initialAlgorithms.map((item) => (
            <option key={item.name} value={item.name}>
              {item.display_name}
            </option>
          ))}
        </select>

        {selectedAlgorithm?.description ? (
          <p className="text-sm text-slate-600">{selectedAlgorithm.description}</p>
        ) : null}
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
            {selectedAlgorithm?.params.map((param) => (
              <input
                key={param.name}
                type="number"
                name={param.name}
                placeholder={param.name}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                value={params[param.name] ?? ""}
                onChange={(e) =>
                  setParams({
                    ...params,
                    [param.name]: e.target.value,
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
          type="submit"
          disabled={!canSave}
          className={
            canSave
              ? "rounded-xl bg-[#005FC9] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#004EB5] hover:shadow-lg"
              : "cursor-not-allowed rounded-xl bg-slate-400 px-6 py-3 font-semibold text-white"
          }
        >
          {isPending ? "Salvando..." : "Salvar anonimização"}
        </button>
      </div>
    </form>
  );
}