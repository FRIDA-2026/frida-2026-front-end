'use client'
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/ui/toastNotification/Toast";
import DatasetUploader from "@/components/dataset/DatasetUploader";
import { apiClientFetch } from "@/lib/apiClientFetch";
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

type Props = {
  initialAlgorithms: AnonymizationAlgorithm[];
  initialDatasetId: string;
};

export default function AnonymizationForm({ initialAlgorithms, initialDatasetId }: Props) {
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [datasetId, setDatasetId] = useState(initialDatasetId ?? "");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [algorithm, setAlgorithm] = useState("");
  const [params, setParams] = useState<Record<string, string>>({});
  const [isPending, setIsPending] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const toast = useToast();

  const selectedAlgorithm = useMemo(
    () => initialAlgorithms.find((item) => item.name === algorithm),
    [algorithm, initialAlgorithms]
  );

  const requiredParamKeys =
    selectedAlgorithm?.params
      .filter((param) => param.required)
      .map((param) => param.name) ?? [];

  function isNumericParam(paramName: string) {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return false;

    const normalizedType = paramDef.type.toLowerCase();
    const hasNumericKeywords = ["number", "int", "integer", "float", "double", "decimal"].some((keyword) =>
      normalizedType.includes(keyword)
    );

    return hasNumericKeywords || !!paramDef.constraints?.min || !!paramDef.constraints?.max || ["alpha", "p", "q"].includes(paramName);
  }

  function isParamWithinConstraints(paramName: string) {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return true;
    const value = params[paramName];
    if (!value) return false;
    if (isNumericParam(paramName)) {
      const num = Number(value);
      if (!Number.isFinite(num)) return false;
      const min = paramDef.constraints?.min;
      const max = paramDef.constraints?.max;
      if (typeof min === "number" && num < min) return false;
      if (typeof max === "number" && num > max) return false;
    }
    return true;
  }

  function getParamErrorMessage(paramName: string): string | null {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return null;
    const value = params[paramName];
    if (paramDef.required && !value?.trim()) {
      return `${paramName} é obrigatório.`;
    }
    if (value && isNumericParam(paramName)) {
      const num = Number(value);
      if (!Number.isFinite(num)) {
        return `${paramName} deve ser um número válido.`;
      }
      const min = paramDef.constraints?.min;
      const max = paramDef.constraints?.max;
      if (typeof min === "number" && typeof max === "number" && (num < min || num > max)) {
        return `${paramName} deve estar entre ${min} e ${max}.`;
      }
      if (typeof min === "number" && num < min) {
        return `${paramName} deve ser no mínimo ${min}.`;
      }
      if (typeof max === "number" && num > max) {
        return `${paramName} deve ser no máximo ${max}.`;
      }
    }
    return null;
  }

  function formatConstraintRange(paramName: string): string | null {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef || !isNumericParam(paramName)) return null;

    const min = paramDef.constraints?.min;
    const max = paramDef.constraints?.max;

    if (typeof min === "number" && typeof max === "number") {
      return `${min} - ${max}`;
    }

    if (typeof min === "number") {
      return `>= ${min}`;
    }

    if (typeof max === "number") {
      return `<= ${max}`;
    }

    return null;
  }

  function formatParamPlaceholder(paramName: string): string {
    const paramDef = selectedAlgorithm?.params.find((p) => p.name === paramName);
    if (!paramDef) return paramName;

    const min = paramDef.constraints?.min;
    const max = paramDef.constraints?.max;

    if (isNumericParam(paramName)) {
      if (typeof min === "number" && typeof max === "number") {
        return `Ex.: ${min} a ${max}`;
      }

      if (typeof min === "number") {
        return `Ex.: ${min} ou mais`;
      }

      if (typeof max === "number") {
        return `Ex.: ${max} ou menos`;
      }

      return "Ex.: 0.5";
    }

    return `Digite ${paramName}`;
  }

  function shouldShowParamError(paramName: string): boolean {
    const value = params[paramName]?.trim();
    if (value) return true;
    return touchedFields.has(paramName) || submitAttempted;
  }

  function handleParamBlur(paramName: string) {
    const newTouched = new Set(touchedFields);
    newTouched.add(paramName);
    setTouchedFields(newTouched);
  }

  const canSave =
    datasetId.trim().length > 0 &&
    !!csvFile &&
    columns.length > 0 &&
    selectedColumns.length > 0 &&
    algorithm.length > 0 &&
    requiredParamKeys.every((key) => params[key]?.trim()) &&
    requiredParamKeys.every((key) => isParamWithinConstraints(key));

  const hasColumns = columns.length > 0;
  const canChooseAlgorithm = selectedColumns.length > 0;
  const canEditParams = canChooseAlgorithm && algorithm.length > 0;

  function handleColumnsExtracted(extractedColumns: string[]) {
    setColumns(extractedColumns);
    setSelectedColumns([]);
    setAlgorithm("");
    setParams({});
    setTouchedFields(new Set());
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
    if (!canSave) {
      setSubmitAttempted(true);
      return;
    }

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
            {selectedAlgorithm?.params.map((param) => {
              const val = params[param.name] ?? "";
              const min = param.constraints?.min;
              const max = param.constraints?.max;
              const errorMsg = getParamErrorMessage(param.name);
              const isInvalid = !!errorMsg && shouldShowParamError(param.name);
              const rangeLabel = formatConstraintRange(param.name);
              const placeholderText = formatParamPlaceholder(param.name);

              return (
                <div key={param.name} className="flex flex-col">
                  <label className="text-sm font-medium text-slate-900 mb-1">
                    {param.name}
                    {rangeLabel ? <span className="text-slate-500"> ({rangeLabel})</span> : null}
                    {param.required && <span className="text-red-600">*</span>}
                  </label>
                  <input
                    type={isNumericParam(param.name) ? "number" : "text"}
                    name={param.name}
                    placeholder={placeholderText}
                    className={`w-full rounded-xl border px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
                      isInvalid
                        ? 'border-red-500 bg-red-50 focus:border-red-500'
                        : 'border-slate-300 bg-white focus:border-slate-400'
                    }`}
                    value={val}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        [param.name]: e.target.value,
                      })
                    }
                    onBlur={() => handleParamBlur(param.name)}
                    disabled={!canEditParams}
                    title={param.description || (!canEditParams ? "Selecione colunas e um algoritmo para editar" : "")}
                    min={min as any}
                    max={max as any}
                    step={isNumericParam(param.name) ? "any" : undefined}
                  />

                  {isInvalid ? (
                    <p className="text-xs text-red-600 mt-1 font-medium">{errorMsg}</p>
                  ) : null}

                  {!isInvalid && param.description ? (
                    <p className="text-xs text-slate-500 mt-1">{param.description}</p>
                  ) : null}

                  {!isInvalid && (typeof min === "number" || typeof max === "number") ? (
                    <p className="text-xs text-slate-400 mt-1">{`Exemplo de preenchimento: ${typeof min === 'number' && typeof max === 'number' ? `${min} a ${max}` : typeof min === 'number' ? `${min} ou mais` : `${max} ou menos`}`}</p>
                  ) : null}
                </div>
              );
            })}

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
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Processando...
            </span>
          ) : (
            "Salvar"
          )}
        </button>
      </div>
    </form>
  );
}
