import { FormSelect } from '@/components/ui/form';
import type { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import ColumnsSelector from '../inputs/ColumnsSelector';
import ParametersSection from '../inputs/ParametersSection';

type Props = {
  visible: boolean;
  algorithms: AnonymizationAlgorithm[];
  columns: string[];
  selectedColumns: string[];
  isLoadingColumns: boolean;
  algorithmWarning: string | null;
  algorithm: string;
  visibleParams: AnonymizationAlgorithm['params'];
  params: Record<string, string>;
  canEditParams: boolean;
  onToggleColumn: (column: string) => void;
  onToggleAllColumns: (selectAll: boolean) => void;
  onAlgorithmChange: (algorithm: string) => void;
  onParamChange: (paramName: string, value: string) => void;
  onParamBlur: (paramName: string) => void;
  isNumericParam: (paramName: string) => boolean;
  getParamErrorMessage: (paramName: string) => string | null;
  formatConstraintRange: (paramName: string) => string | null;
  formatParamPlaceholder: (paramName: string) => string;
  shouldShowParamError: (paramName: string) => boolean;
};

export default function ExpertModeSection({
  visible,
  algorithms,
  columns,
  selectedColumns,
  isLoadingColumns,
  algorithmWarning,
  algorithm,
  visibleParams,
  params,
  canEditParams,
  onToggleColumn,
  onToggleAllColumns,
  onAlgorithmChange,
  onParamChange,
  onParamBlur,
  isNumericParam,
  getParamErrorMessage,
  formatConstraintRange,
  formatParamPlaceholder,
  shouldShowParamError,
}: Props) {
  return (
    <div className="flex flex-col gap-5" hidden={!visible}>
      <ColumnsSelector
        columns={columns}
        selectedColumns={selectedColumns}
        onToggleColumn={onToggleColumn}
        onToggleAllColumns={onToggleAllColumns}
        isLoading={isLoadingColumns}
        errorMessage={algorithmWarning}
      />

      {selectedColumns.length > 0 && (
        <FormSelect
          name="algorithm"
          label="Anonymization Algorithm:"
          options={algorithms.map(({ display_name, name }) => ({
            label: display_name,
            value: name,
          }))}
          value={algorithm}
          onValueChange={onAlgorithmChange}
          orientation="horizontal"
        />
      )}

      {algorithm && selectedColumns.length > 0 && (
        <ParametersSection
          algorithm={algorithm}
          visibleParams={visibleParams}
          params={params}
          canEditParams={canEditParams}
          onParamChange={onParamChange}
          onParamBlur={onParamBlur}
          isNumericParam={isNumericParam}
          getParamErrorMessage={getParamErrorMessage}
          formatConstraintRange={formatConstraintRange}
          formatParamPlaceholder={formatParamPlaceholder}
          shouldShowParamError={shouldShowParamError}
        />
      )}
    </div>
  );
}
