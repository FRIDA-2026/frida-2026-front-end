'use client';

import DatasetUploader from '@/components/dataset/DatasetUploader';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import TaskProgress from '@/components/ui/progress-bars/TaskProgress';
import {
  startTransition,
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import handleAnonymizeDataset from '@/actions/datasets/handleAnonymizeDataset/handleAnonymizeDataset';
import { PageContainer, PageHeader } from '@/components/ui/layout';
import { FormSection } from '@/components/ui/form';
import { SliderToggle } from '@/components/ui/data-display/SliderToggle';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import GuidedModeSection from './GuidedModeSection';
import ExpertModeSection from './ExpertModeSection';
import { useParameterValidation } from './useParameterValidation';
import { FormSubmitButton } from '@/components/ui/pages';
import ColumnsSelector from './ColumnsSelector';
import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { uploadDatasetService } from '@/services/dataset/UploadDatasetService';
import { apiClientFetch } from '@/lib/apiClientFetch';
import type { DatasetPreviewResponse } from '@/models/dataset/DatasetPreviewResponse';
import type { TaskProgressData } from '@/models/dataset/TaskProgressData';
import { TaskStatus } from '@/models/dataset/TaskStatus';

// ponytail: fixed 60-poll cap (~90s). The backend upload is async; it queues
// a Celery task that converts the file to canonical Parquet. If the contract
// is implemented as the card promises (upload returns the column schema
// synchronously), delete pollUploadTask and the preview fetch.
const UPLOAD_POLL_INTERVAL_MS = 1500;
const UPLOAD_POLL_LIMIT = 60;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function pollUploadTask(
  datasetId: string,
  taskId: string,
): Promise<DatasetPreviewResponse> {
  let attempts = 0;
  while (attempts < UPLOAD_POLL_LIMIT) {
    attempts += 1;
    const task = await apiClientFetch<TaskProgressData>(`/api/tasks/${taskId}`);
    if (task.status === TaskStatus.failure) {
      const reason = typeof task.result === 'string' ? task.result : null;
      throw new Error(reason ?? 'File processing failed. Please try again.');
    }
    if (task.status === TaskStatus.success) break;
    await delay(UPLOAD_POLL_INTERVAL_MS);
  }
  if (attempts >= UPLOAD_POLL_LIMIT) {
    throw new Error('Processing timed out. Please try again.');
  }
  return apiClientFetch<DatasetPreviewResponse>(
    `/api/datasets/${datasetId}/preview`,
  );
}

type Props = {
  initialAlgorithms: AnonymizationAlgorithm[];
  initialDatasetId: string;
  initialColumns?: string[];
};

export default function AnonymizationForm({
  initialAlgorithms,
  initialDatasetId,
  initialColumns = [],
}: Props) {
  const [datasetFile, setDatasetFile] = useState<File | null>(null);
  const [configurationMode, setConfigurationMode] = useState<ConfigurationMode>(
    ConfigurationMode.GUIDED,
  );

  const [privacyLevel, setPrivacyLevel] = useState<string>('balanced');

  const [columns, setColumns] = useState<string[]>(initialColumns);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'uploading' | 'processing' | 'error'
  >('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [algorithm, setAlgorithm] = useState('');
  const [params, setParams] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [algorithmWarning, setAlgorithmWarning] = useState<string | null>(null);

  const [submitAttempted, setSubmitAttempted] = useState(false);

  const toast = useToast();
  const [state, formAction, isPending] = useActionState(
    async (
      _previousResult: AnonymizationResultState | null,
      payload: FormData,
    ) => {
      if (datasetFile) payload.set('csv_file', datasetFile);

      if (configurationMode === ConfigurationMode.GUIDED) {
        payload.set('privacy_level', privacyLevel);
        return handleAnonymizeDataset(payload, 'guided');
      } else {
        payload.set('dataset_id', initialDatasetId);
        payload.set('algorithm', algorithm);
        payload.set('columns', JSON.stringify(selectedColumns));
        Object.entries(params).forEach(([name, value]) => {
          payload.set(name, value);
        });
        return handleAnonymizeDataset(payload, ConfigurationMode.EXPERT);
      }
    },
    null,
  );

  const submittedTaskId = state?.type === 'success' ? state.taskId : undefined;

  useEffect(() => {
    if (!state) return;
    if (state.type === 'fail') {
      toast.error(state.error);
      return;
    }

    if (state.configurationMode === ConfigurationMode.GUIDED)
      toast.success('[SIMULATED] Dataset sent for anonymization!');
    else toast.success('Dataset sent for anonymization!');

    if (!state.taskId) {
      const timer = window.setTimeout(() => {
        window.location.href = '/datasets?view=all';
      }, 1000);

      return () => window.clearTimeout(timer);
    }
  }, [state, toast]);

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

  // Dataset already stored on the server (UPLOADED status) means no
  // re-upload is needed; initialColumns is only non-empty in that case.
  const hasUploadedDataset = initialColumns.length > 0;
  const datasetReady = Boolean(datasetFile) || hasUploadedDataset;

  const canSave = useMemo(() => {
    switch (configurationMode) {
      case ConfigurationMode.EXPERT:
        if (
          !initialDatasetId.trim().length ||
          !datasetReady ||
          !columns.length ||
          !selectedColumns.length ||
          !algorithm.length
        ) {
          return false;
        }

        if (!requiredParamKeys.every((key) => params[key]?.trim())) {
          return false;
        }

        for (const param of visibleParams) {
          const value = params[param.name];

          if (
            value?.trim() &&
            !validation.isParamWithinConstraints(param.name)
          ) {
            return false;
          }
        }

        return true;

      case ConfigurationMode.GUIDED:
        if (datasetReady && selectedColumns.length > 0) return true;
        else return false;
    }
  }, [
    configurationMode,
    initialDatasetId,
    datasetReady,
    columns,
    selectedColumns,
    algorithm,
    requiredParamKeys,
    params,
    validation,
    visibleParams,
  ]);

  const canEditParams = selectedColumns.length > 0 && algorithm.length > 0;

  function uploadFile(file: File) {
    setUploadStatus('uploading');
    setUploadError(null);

    // Two-phase upload: POST upload returns a task handle, poll the task until
    // SUCCESS, then read the column schema from preview.
    uploadDatasetService(initialDatasetId, file)
      .then((response) => {
        setUploadStatus('processing');
        return pollUploadTask(initialDatasetId, response.task_id);
      })
      .then((preview) => {
        setColumns(preview.columns.map((column) => column.name));
        setUploadStatus('idle');
      })
      .catch((error: unknown) => {
        setColumns([]);
        setUploadStatus('error');
        setUploadError(
          error instanceof Error
            ? error.message
            : 'Upload failed. Please try again.',
        );
      });
  }

  function handleFileSelected(file: File | null) {
    setDatasetFile(file);

    setColumns([]);
    setSelectedColumns([]);
    setPrivacyLevel('balanced');
    setAlgorithm('');
    setParams({});
    setTouchedFields(new Set());
    setAlgorithmWarning(null);

    if (!file) {
      setUploadStatus('idle');
      setUploadError(null);
      return;
    }

    uploadFile(file);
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

      if (next.length === 0) {
        setAlgorithm('');
        setParams({});
      }

      return next;
    });
  }

  function handleAlgorithmChange(nextAlgorithm: string) {
    const nextParams = initialAlgorithms.find(
      (item) => item.name === nextAlgorithm,
    )?.params;

    setAlgorithm(nextAlgorithm);
    setParams((current) =>
      Object.fromEntries(
        (nextParams ?? [])
          .filter((param) => param.name !== 'bounds')
          .map((param) => [param.name, current[param.name] ?? '']),
      ),
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isPending) {
      return;
    }

    if (!canSave) {
      setSubmitAttempted(true);
      return;
    }

    startTransition(() => formAction(new FormData(e.currentTarget)));
  }

  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selectedColumns.length > 0 || canSave) {
      const scrollContainer = containerRef.current?.closest('main');
      scrollContainer?.scrollTo({
        top: scrollContainer.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [selectedColumns, canSave]);

  return (
    <PageContainer>
      <div ref={containerRef}>
        <PageHeader
          title="Anonymize Dataset"
          subtitle="Upload and anonymize your dataset with an anonymization algorithm."
        />

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <FormSection>
            <section className="flex flex-col gap-5">
              <h3 className="text-lg font-semibold">Dataset</h3>

              <div className="flex flex-col gap-3">
                <p className="font-medium text-foreground">Dataset File</p>
                {hasUploadedDataset ? (
                  <p className="text-sm text-muted-foreground">
                    File already uploaded.
                  </p>
                ) : (
                  <>
                    <DatasetUploader
                      inputName="csv_file"
                      onFileSelected={handleFileSelected}
                      onFileError={(message) => {
                        setUploadError(message);
                        setUploadStatus(message ? 'error' : 'idle');
                      }}
                    />

                    {uploadStatus === 'uploading' && (
                      <p className="text-sm text-muted-foreground">
                        Uploading...
                      </p>
                    )}

                    {uploadStatus === 'processing' && (
                      <p className="text-sm text-muted-foreground">
                        Processing...
                      </p>
                    )}

                    {uploadStatus === 'error' && uploadError && (
                      <p className="text-sm text-destructive">{uploadError}</p>
                    )}
                  </>
                )}
              </div>

              {datasetReady && (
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
                  isLoading={
                    uploadStatus === 'uploading' ||
                    uploadStatus === 'processing'
                  }
                  errorMessage={algorithmWarning}
                />
              )}
            </section>
          </FormSection>

          {datasetReady && selectedColumns.length > 0 && (
            <FormSection>
              <section className="flex flex-col gap-5">
                <div className="flex items-center">
                  <h3 className="text-lg font-semibold">Define Parameters</h3>
                  <div className="ml-auto flex items-center gap-3">
                    <p className="text-sm text-muted-foreground">
                      Configuration Mode:
                    </p>
                    <SliderToggle
                      options={[
                        {
                          label: 'Guided',
                          value: 'guided',
                          description: 'Adjust general privacy level',
                        },
                        {
                          label: 'Expert',
                          value: 'expert',
                          description: 'Manually configure each column',
                        },
                      ]}
                      active={configurationMode}
                      onChange={(value) =>
                        setConfigurationMode(value as ConfigurationMode)
                      }
                    />
                  </div>
                </div>

                <ExpertModeSection
                  visible={configurationMode === ConfigurationMode.EXPERT}
                  algorithms={initialAlgorithms}
                  selectedColumns={selectedColumns}
                  algorithm={algorithm}
                  visibleParams={visibleParams}
                  params={params}
                  canEditParams={canEditParams}
                  onAlgorithmChange={handleAlgorithmChange}
                  onParamChange={(paramName, value) =>
                    setParams((current) => ({
                      ...current,
                      [paramName]: value,
                    }))
                  }
                  onParamBlur={(paramName) =>
                    setTouchedFields((current) =>
                      new Set(current).add(paramName),
                    )
                  }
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

                <GuidedModeSection
                  visible={configurationMode === ConfigurationMode.GUIDED}
                  privacyLevel={privacyLevel}
                  setPrivacyLevel={setPrivacyLevel}
                />
              </section>
            </FormSection>
          )}

          {submittedTaskId ? (
            <TaskProgress
              taskId={submittedTaskId}
              onComplete={() => (window.location.href = '/datasets?view=mine')}
            />
          ) : (
            <FormSubmitButton
              isPending={isPending}
              disabled={!canSave}
              label="Anonymize Dataset"
              className="sm:w-full"
            />
          )}
        </form>
      </div>
    </PageContainer>
  );
}
