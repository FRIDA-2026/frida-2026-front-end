'use client'
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";
import ParameterInput from "./ParameterInput";

interface ParametersSectionProps {
  algorithm: string;
  selectedAlgorithm: AnonymizationAlgorithm | undefined;
  params: Record<string, string>;
  canEditParams: boolean;
  onParamChange: (paramName: string, value: string) => void;
  onParamBlur: (paramName: string) => void;
  isNumericParam: (name: string) => boolean;
  getParamErrorMessage: (name: string) => string | null;
  formatConstraintRange: (name: string) => string | null;
  formatParamPlaceholder: (name: string) => string;
  shouldShowParamError: (name: string) => boolean;
}

export default function ParametersSection({
  algorithm,
  selectedAlgorithm,
  params,
  canEditParams,
  onParamChange,
  onParamBlur,
  isNumericParam,
  getParamErrorMessage,
  formatConstraintRange,
  formatParamPlaceholder,
  shouldShowParamError,
}: ParametersSectionProps) {
  return (
    <section
      className="flex flex-col gap-3 rounded-2xl border border-slate-400 bg-white p-6 shadow-sm"
      title={!canEditParams ? "Select columns and an algorithm to edit" : ""}
    >
      <div>
        <p className="text-base font-semibold text-slate-900">Parameters</p>
      </div>

      {algorithm ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {selectedAlgorithm?.params.map((param) => (
            <ParameterInput
              key={param.name}
              param={param}
              value={params[param.name] ?? ""}
              isNumericParam={isNumericParam}
              getParamErrorMessage={getParamErrorMessage}
              formatConstraintRange={formatConstraintRange}
              formatParamPlaceholder={formatParamPlaceholder}
              shouldShowParamError={shouldShowParamError}
              onChange={(value) => onParamChange(param.name, value)}
              onBlur={() => onParamBlur(param.name)}
              disabled={!canEditParams}
            />
          ))}

          {!Object.keys(params).length ? (
            <p className="text-sm text-slate-500 sm:col-span-2">
              No parameters available for this algorithm.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-500">
          Select an algorithm to view its parameters.
        </div>
      )}
    </section>
  );
}
