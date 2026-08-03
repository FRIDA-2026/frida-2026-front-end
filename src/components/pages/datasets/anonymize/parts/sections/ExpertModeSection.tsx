import { FormSelect } from '@/components/ui/form';
import type { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import ParametersSection from '../inputs/ParametersSection';
import { useEffect, useRef } from 'react';

type Props = {
  visible: boolean;
  algorithms: AnonymizationAlgorithm[];
  selectedColumns: string[];
  algorithm: string;
  visibleParams: AnonymizationAlgorithm['params'];
  params: Record<string, string>;
  canEditParams: boolean;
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
  selectedColumns,
  algorithm,
  visibleParams,
  params,
  canEditParams,
  onAlgorithmChange,
  onParamChange,
  onParamBlur,
  isNumericParam,
  getParamErrorMessage,
  formatConstraintRange,
  formatParamPlaceholder,
  shouldShowParamError,
}: Props) {
  const algorithmSelectRef = useRef<HTMLDivElement>(null);
  const showAlgorithmSelect = visible && selectedColumns.length > 0;

  const parametersSectionRef = useRef<HTMLDivElement>(null);
  const showParametersSection = visible && showAlgorithmSelect && algorithm;

  useEffect(() => {
    if (showAlgorithmSelect) {
      algorithmSelectRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }

    if (showParametersSection) {
      parametersSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [showAlgorithmSelect, showParametersSection]);

  return (
    <div className="flex flex-col gap-5" hidden={!visible}>
      {showAlgorithmSelect && (
        <div ref={algorithmSelectRef}>
          <FormSelect
            name="algorithm"
            label="Anonymization Algorithm:"
            options={algorithms.map(({ display_name, name }) => ({
              label: display_name,
              value: name,
            }))}
            value={algorithm}
            placeholder="Select algorithm..."
            onValueChange={onAlgorithmChange}
            orientation="horizontal"
          />
        </div>
      )}

      {showParametersSection && (
        <div ref={parametersSectionRef}>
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
        </div>
      )}
    </div>
  );
}
