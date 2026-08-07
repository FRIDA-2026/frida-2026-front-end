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
import ColumnSelectorItem from './ColumnSelectorItem';

type Props = {
  initialAlgorithms: AnonymizationAlgorithm[];
  initialDatasetId: string;
};

export default function AnonymizationForm({
  initialAlgorithms,
  initialDatasetId,
}: Props) {
  const MOCKED_COLUMNS: string[] =
    'Id,Hour,HR,O2Sat,Temp,SBP,MAP,DBP,Resp,EtCO2,BaseExcess,HCO3,FiO2,pH,PaCO2,SaO2,AST,BUN,Alkalinephos,Calcium,Chloride,Creatinine,Bilirubin_direct,Glucose,Lactate,Magnesium,Phosphate,Potassium,Bilirubin_total,TroponinI,Hct,Hgb,PTT,WBC,Fibrinogen,Platelets,Age,Gender,Unit1,Unit2,HospAdmTime,ICULOS,SepsisLabel,Patient_ID'.split(
      ',',
    );

  // basic requirements
  const [datasetFile, setDatasetFile] = useState<File | null>(null);
  const [configurationMode, setConfigurationMode] = useState<ConfigurationMode>(
    ConfigurationMode.GUIDED,
  );

  // guided mode requirements
  const [privacyLevel, setPrivacyLevel] = useState<string>('balanced');

  // expert mode requirements
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [isLoadingColumns, setIsLoadingColumns] = useState(false);
  const [algorithm, setAlgorithm] = useState('');
  const [params, setParams] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [algorithmWarning, setAlgorithmWarning] = useState<string | null>(null);

  const [submitAttempted, setSubmitAttempted] = useState(false);

  const toast = useToast();
  const [state, formAction, isPending] = useActionState(
    // defining payload for action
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

  const canSave = useMemo(() => {
    // Check basic requirements

    switch (configurationMode) {
      case ConfigurationMode.EXPERT:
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

          if (
            value?.trim() &&
            !validation.isParamWithinConstraints(param.name)
          ) {
            return false;
          }
        }

        return true;

      case ConfigurationMode.GUIDED:
        if (datasetFile && selectedColumns.length > 0) return true;
        else return false;
    }
  }, [
    configurationMode,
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

  const canEditParams = selectedColumns.length > 0 && algorithm.length > 0;

  function handleFileSelected(file: File | null) {
    setDatasetFile(file);

    // TODO: receive columns from backend
    setColumns(file ? MOCKED_COLUMNS : []);

    // resetting states to prevent stale configura
    setSelectedColumns([]);
    setPrivacyLevel('balanced');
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

        <ColumnSelectorItem selected={true} />
        <ColumnSelectorItem selected={false} />

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <FormSection>
            <section className="flex flex-col gap-5">
              <h3 className="text-lg font-semibold">Dataset</h3>

              <div className="flex flex-col gap-3">
                <p className="font-medium text-foreground">Dataset File</p>
                <DatasetUploader
                  inputName="csv_file"
                  onFileSelected={handleFileSelected}
                />
              </div>

              {datasetFile && (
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
              )}
            </section>
          </FormSection>

          {datasetFile && selectedColumns.length > 0 && (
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
