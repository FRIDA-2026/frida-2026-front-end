'use client';
import DatasetUploader from '@/components/dataset/DatasetUploader';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { apiClientFetch } from '@/lib/apiClientFetch';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import TaskProgress from '@/components/ui/TaskProgress';
import { useEffect, useMemo, useState } from 'react';
import AlgorithmSelector from './components/AlgorithmSelector';
import ColumnsSelector from './components/ColumnsSelector';
import ParametersSection from './components/ParametersSection';
import { useParameterValidation } from './hooks/useParameterValidation';

type Props = {
  initialAlgorithms: AnonymizationAlgorithm[];
  initialDatasetId: string;
};

export default function AnonymizationForm({
  initialAlgorithms,
  initialDatasetId,
}: Props) {
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [isLoadingColumns, setIsLoadingColumns] = useState(false);
  const [datasetFile, setDatasetFile] = useState<File | null>(null);
  const [algorithm, setAlgorithm] = useState('');
  const [params, setParams] = useState<Record<string, string>>({});
  const [isPending, setIsPending] = useState(false);
  const [submittedTaskId, setSubmittedTaskId] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [algorithmWarning, setAlgorithmWarning] = useState<string | null>(null);
  const toast = useToast();

  const selectedAlgorithm = useMemo(
    () => initialAlgorithms.find((item) => item.name === algorithm),
    [algorithm, initialAlgorithms],
  );

  const visibleParams = useMemo(
    () =>
      selectedAlgorithm?.params.filter((param) => param.name !== 'bounds') ??
      [],
    [selectedAlgorithm],
  );

  const validation = useParameterValidation({ selectedAlgorithm, params });

  const requiredParamKeys = useMemo(
    () =>
      visibleParams
        .filter((param) => param.required)
        .map((param) => param.name),
    [visibleParams],
  );

  const canSave = useMemo(() => {
    // Check basic requirements
    if (
      !initialDatasetId.trim().length ||
      !datasetFile ||
      !columns.length ||
      !selectedColumns.length ||
      !algorithm.length
    ) {
      return false;
    }

    // Check all required params have values
    if (!requiredParamKeys.every((key) => params[key]?.trim())) {
      return false;
    }

    // Check ALL params with values are within constraints (not just required)
    for (const param of visibleParams) {
      const value = params[param.name];

      if (value?.trim() && !validation.isParamWithinConstraints(param.name)) {
        return false;
      }
    }

    return true;
  }, [
    initialDatasetId,
    datasetFile,
    columns,
    selectedColumns,
    algorithm,
    requiredParamKeys,
    params,
    validation,
    visibleParams,
  ]);

  const canChooseAlgorithm = selectedColumns.length > 0;
  const canEditParams = canChooseAlgorithm && algorithm.length > 0;

  function handleColumnsExtracted(extractedColumns: string[]) {
    setColumns(extractedColumns);
    setSelectedColumns([]);
    setAlgorithm('');
    setParams({});
    setTouchedFields(new Set());
    setIsLoadingColumns(false);
  }

  function toggleSelectedColumn(column: string) {
    setSelectedColumns((current) => {
      const exists = current.includes(column);
      const next = exists
        ? current.filter((item) => item !== column)
        : [...current, column];

      // If selecting a column, clear the warning
      if (!exists && algorithmWarning) {
        setAlgorithmWarning(null);
      }

      // If no columns left, reset algorithm and params
      if (next.length === 0) {
        setAlgorithm('');
        setParams({});
      }

      return next;
    });
  }

  function handleAlgorithmChange(value: string) {
    if (selectedColumns.length === 0) {
      const msg = 'Select at least one column to enable algorithm selection.';
      setAlgorithmWarning(msg);
      toast.error(msg);
      return;
    }

    setAlgorithmWarning(null);
    setAlgorithm(value);
  }

  useEffect(() => {
    setParams((current) => {
      const nextParams: Record<string, string> = {};

      visibleParams.forEach((param) => {
        nextParams[param.name] = current[param.name] ?? '';
      });

      return nextParams;
    });
  }, [visibleParams]);

  function handleFileSelected(file: File | null) {
    setDatasetFile(file);

    if (!file) {
      setColumns([]);
      setSelectedColumns([]);
      setIsLoadingColumns(false);
      return;
    }

    // TODO: Replace with backend header extraction when available.
    setIsLoadingColumns(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSave) {
      setSubmitAttempted(true);
      return;
    }

    const payload = new FormData();
    payload.append('dataset_id', initialDatasetId);
    payload.append('algorithm', algorithm);
    payload.append('columns', JSON.stringify(selectedColumns));

    if (datasetFile) {
      payload.append('dataset_file', datasetFile);
    }

    Object.entries(params).forEach(([key, value]) => {
      payload.append(key, value);
    });

    try {
      setIsPending(true);
      const res = await apiClientFetch<{
        ok: boolean;
        task_id?: string;
        message?: string;
      }>('/api/anonymization/submit', {
        method: 'POST',
        body: payload,
        skipContentType: true,
      });

      toast.success('Dataset sent for anonymization!');

      if (res.task_id) {
        setSubmittedTaskId(res.task_id);
      } else {
        await new Promise((r) => setTimeout(r, 1000));
        window.location.href = '/datasets?view=all';
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to anonymize dataset.',
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      <form className="flex flex-col gap-8" onSubmit={handleSubmit}>
        <section className="flex flex-col gap-3">
          <p className="font-semibold">Select Dataset File</p>
          <DatasetUploader
            inputName="dataset_file"
            onFileSelected={handleFileSelected}
          />
        </section>

        <ColumnsSelector
          columns={columns}
          selectedColumns={selectedColumns}
          onToggleColumn={toggleSelectedColumn}
          onToggleAllColumns={(selectAll) => {
            setSelectedColumns(selectAll ? columns : []);
          }}
          isLoading={isLoadingColumns}
          errorMessage={algorithmWarning}
        />

        <AlgorithmSelector
          algorithms={initialAlgorithms}
          algorithm={algorithm}
          canChooseAlgorithm={canChooseAlgorithm}
          selectedAlgorithm={selectedAlgorithm}
          onAlgorithmChange={handleAlgorithmChange}
        />

        <ParametersSection
          algorithm={algorithm}
          visibleParams={visibleParams}
          params={params}
          canEditParams={canEditParams}
          onParamChange={(paramName, value) =>
            setParams({ ...params, [paramName]: value })
          }
          onParamBlur={(paramName) => {
            const newTouched = new Set(touchedFields);
            newTouched.add(paramName);
            setTouchedFields(newTouched);
          }}
          isNumericParam={validation.isNumericParam}
          getParamErrorMessage={validation.getParamErrorMessage}
          formatConstraintRange={validation.formatConstraintRange}
          formatParamPlaceholder={validation.formatParamPlaceholder}
          shouldShowParamError={(paramName) =>
            validation.shouldShowParamError(
              paramName,
              touchedFields,
              submitAttempted,
            )
          }
        />

        {submittedTaskId ? (
          <TaskProgress
            taskId={submittedTaskId}
            onComplete={() => (window.location.href = '/datasets?view=mine')}
          />
        ) : (
          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={!canSave || !!submittedTaskId}
              className={
                canSave
                  ? 'w-full rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-md transition hover:bg-brand-dark hover:shadow-lg hover:cursor-pointer'
                  : 'w-full cursor-not-allowed rounded-xl bg-muted px-6 py-3 font-semibold text-muted-foreground'
              }
            >
              {isPending ? (
                <span className="flex items-center justify-center w-full gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Preparing Dataset...
                </span>
              ) : (
                'Save'
              )}
            </button>
          </div>
        )}
      </form>
    </>
  );
}
