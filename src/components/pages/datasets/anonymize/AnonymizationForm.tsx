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
import InfoBox from '@/components/ui/alerts/InfoBox';
import GuidedModeSection from './GuidedModeSection';
import ExpertModeSection from './ExpertModeSection';
import { useParameterValidation } from './useParameterValidation';
import { FormSubmitButton } from '@/components/ui/pages';
import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { uploadDatasetService } from '@/services/dataset/UploadDatasetService';
import { apiClientFetch } from '@/lib/apiClientFetch';
import type {
  ColumnStatResponse,
  DatasetPreviewResponse,
} from '@/models/dataset/DatasetPreviewResponse';
import type { TaskProgressData } from '@/models/dataset/TaskProgressData';
import { TaskStatus } from '@/models/dataset/TaskStatus';
import ColumnSelector from './ColumnSelector';

import type { DatasetFormat } from '@/models/api/contracts';
import { FORMAT_ICONS } from '@/models/dataset/DatasetFormatOptions';
import { File as FileIcon, CheckCircle2 } from 'lucide-react';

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
  initialColumns?: ColumnStatResponse[];
  allowedUploadFormats?: string[];
  maxFileSizeBytes?: number;
  originalFormat?: DatasetFormat;
  datasetTitle?: string;
  fileName?: string;
};

export default function AnonymizationForm({
  initialAlgorithms,
  initialDatasetId,
  initialColumns = [],
  allowedUploadFormats,
  maxFileSizeBytes,
  originalFormat,
  datasetTitle,
  fileName,
}: Props) {
  const [datasetFile, setDatasetFile] = useState<File | null>(null);
  const [configurationMode, setConfigurationMode] = useState<ConfigurationMode>(
    ConfigurationMode.GUIDED,
  );

  const [privacyLevel, setPrivacyLevel] = useState<string>('balanced');

  const [columns, setColumns] = useState<ColumnStatResponse[]>(initialColumns);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'uploading' | 'processing' | 'error'
  >('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [algorithm, setAlgorithm] = useState('');
  const [params, setParams] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());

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
        setColumns(preview.columns.map((column) => column));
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

    if (!file) {
      setUploadStatus('idle');
      setUploadError(null);
      return;
    }

    uploadFile(file);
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

  const formatKey = originalFormat?.toLowerCase() || '';
  const UploadedFormatIcon = FORMAT_ICONS[formatKey] || FileIcon;
  const extension = formatKey ? `.${formatKey}` : '';

  const displayFileName =
    fileName ||
    (datasetTitle
      ? `${datasetTitle.trim().toLowerCase().replace(/\s+/g, '_')}${extension}`
      : `dataset${extension}`);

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
                  <div className="flex items-center justify-between border border-border bg-card rounded-xl p-4 shadow-xs animate-fade-in">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 bg-brand/10 text-brand rounded-lg">
                        <UploadedFormatIcon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {displayFileName}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          File already uploaded and ready for anonymization
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/60 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Uploaded
                    </span>
                  </div>
                ) : (
                  <>
                    <DatasetUploader
                      inputName="csv_file"
                      onFileSelected={handleFileSelected}
                      allowedFormats={allowedUploadFormats}
                      maxFileSizeBytes={maxFileSizeBytes}
                      onFileError={(message) => {
                        setUploadError(message);
                        setUploadStatus(message ? 'error' : 'idle');
                      }}
                    />

                    {uploadStatus === 'uploading' && (
                      <InfoBox message="Uploading..." status="uploading" />
                    )}

                    {uploadStatus === 'processing' && (
                      <InfoBox message="Processing..." status="processing" />
                    )}

                    {uploadStatus === 'error' && uploadError && (
                      <InfoBox message={uploadError} status="error" />
                    )}
                  </>
                )}
              </div>

              {columns.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-foreground">Columns</p>
                    <p className="text-sm text-muted-foreground">
                      Select the columns that should be included in the
                      anonymization process.
                    </p>
                  </div>
                  <ColumnSelector
                    columns={columns}
                    selectedColumns={selectedColumns}
                    setSelectedColumns={setSelectedColumns}
                  />
                </div>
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
