'use client';
import DatasetUploader from '@/components/dataset/DatasetUploader';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { apiClientFetch } from '@/lib/apiClientFetch';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import TaskProgress from '@/components/ui/progress-bars/TaskProgress';
import { useEffect, useMemo, useState } from 'react';
import ColumnsSelector from './components/ColumnsSelector';
import ParametersSection from './components/ParametersSection';
import { useParameterValidation } from './hooks/useParameterValidation';
import { PageContainer, PageHeader } from '@/components/ui/layout';
import { FormBox, FormSelect } from '@/components/ui/form';
import {
  SliderToggle,
  SliderToggleOption,
} from '@/components/ui/data-display/SliderToggle';
import { RadioGroup } from '@/components/ui/shadcn/radio-group';
import RadioButton from '@/components/ui/buttons/RadioButton';
import ProgressBar from '@/components/ui/progress-bars/ProgressBar';
import handleAnonymizeDataset from '@/actions/datasets/handleAnonymizeDataset';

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
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [algorithm, setAlgorithm] = useState('');
  const [params, setParams] = useState<Record<string, string>>({});
  const [isPending, setIsPending] = useState(false);
  const [submittedTaskId, setSubmittedTaskId] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [algorithmWarning, setAlgorithmWarning] = useState<string | null>(null);
  const toast = useToast();

  const [configurationMode, setConfigurationMode] = useState<string>('guided');

  const options: Record<string, SliderToggleOption> = {
    high_utility: {
      value: 'high_utility',
      label: 'High Utility',
      description: 'High utility, low privacy',
    },
    balanced: {
      value: 'balanced',
      label: 'Balanced',
      description: 'Medium utility, medium privacy',
    },

    high_privacy: {
      value: 'high_privacy',
      label: 'High Privacy',
      description: 'Low utility, high privacy',
    },
  };

  const progressPrivacyRelation: Record<string, number> = {
    high_utility: 10,
    balanced: 50,
    high_privacy: 100,
  };

  const [selectedOption, setSelectedOption] = useState<SliderToggleOption>(
    options.balanced,
  );
  const [progress, setProgress] = useState<number>(
    progressPrivacyRelation[selectedOption.value],
  );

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
      !csvFile ||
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
    csvFile,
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
    setCsvFile(file);
    setIsLoadingColumns(!!file);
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

    if (csvFile) {
      payload.append('csv_file', csvFile);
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

  // Configuration modes
  function ExpertMode() {
    return (
      <>
        <ColumnsSelector
          columns={columns}
          selectedColumns={selectedColumns}
          onToggleColumn={toggleSelectedColumn}
          onToggleAllColumns={(selectAll) => {
            setSelectedColumns(selectAll ? columns : []);
            if (!selectAll) {
              setAlgorithm('');
              setParams({});
            }
          }}
          isLoading={isLoadingColumns}
          errorMessage={algorithmWarning}
        />

        {selectedColumns.length > 0 && (
          <FormSelect
            name="algorithm"
            label="Anonymization Algorithm:"
            options={initialAlgorithms.map((algorithm) => ({
              label: algorithm.display_name,
              value: algorithm.name,
            }))}
            value={algorithm}
            onValueChange={setAlgorithm}
            orientation="horizontal"
          />
        )}

        {algorithm && selectedColumns && (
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
        )}

        {Object.keys(params).length > 0 && (
          <>
            {submittedTaskId ? (
              <TaskProgress
                taskId={submittedTaskId}
                onComplete={() =>
                  (window.location.href = '/datasets?view=mine')
                }
              />
            ) : (
              <div className="flex items-center justify-end pt-2">
                <button
                    type="button"
                    onClick={() => {
                      handleAnonymizeDataset(Number(initialDatasetId), algorithm, columns, csvFile, params)
                    }}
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
          </>
        )}
      </>
    );
  }

  function GuidedMode() {
    return (
      <>
        <div className="flex flex-col gap-7">
          <div className="flex flex-col">
            <h3 className="text-lg font-semibold">Privacy Level</h3>
            <p className="text-sm text-gray-500">
              Adjust the privacy level to your preference.
            </p>
          </div>

          <RadioGroup
            aria-label="Privacy level"
            orientation="horizontal"
            value={selectedOption.value}
            onValueChange={(value) => {
              setSelectedOption(options[value]);
              setProgress(progressPrivacyRelation[value]);
            }}
            className="grid w-full grid-flow-col auto-cols-fr gap-10"
          >
            {Object.values(options).map((option) => (
              <RadioButton
                key={option.value}
                label={option.label}
                value={option.value}
              />
            ))}
          </RadioGroup>

          <ProgressBar
            heatLevel={progress}
            lowerLimitLabel="<- More Utility"
            upperLimitLabel="More Privacy ->"
            hint={selectedOption.description}
          />
        </div>
      </>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Anonymize Dataset"
        subtitle="Upload and anonymize your dataset with an anonymization algorithm"
      />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormBox>
          <section className="flex flex-col gap-5">
            <h3 className="text-lg font-semibold">Select Dataset File</h3>
            <DatasetUploader
              inputName="csv_file"
              onColumnsExtracted={handleColumnsExtracted}
              onFileSelected={handleFileSelected}
            />
          </section>
        </FormBox>

        {csvFile && (
          <FormBox>
            <section className="flex flex-col gap-5">
              <div className="flex items-center">
                <h3 className="text-lg font-semibold">Define Parameters</h3>
                <div className="ml-auto flex items-center gap-3">
                  <p className="text-sm text-muted-foreground">
                    Configuration Mode:
                  </p>
                  <SliderToggle
                    options={[
                      { label: 'Guided', value: 'guided' },
                      { label: 'Expert', value: 'expert' },
                    ]}
                    active={configurationMode}
                    onChange={(value) => setConfigurationMode(value)}
                  />
                </div>
              </div>

              {configurationMode === 'expert' ? ExpertMode() : GuidedMode()}
            </section>
          </FormBox>
        )}
      </form>
    </PageContainer>
  );
}
