'use client'
import { AnonymizationAlgorithm } from "@/models/dataset/Anonymization";

type ParamDef = AnonymizationAlgorithm['params'][0];

interface ParameterInputProps {
  param: ParamDef;
  value: string;
  isNumericParam: (name: string) => boolean;
  getParamErrorMessage: (name: string) => string | null;
  formatConstraintRange: (name: string) => string | null;
  formatParamPlaceholder: (name: string) => string;
  shouldShowParamError: (name: string) => boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
  disabled: boolean;
}

export default function ParameterInput({
  param,
  value,
  isNumericParam,
  getParamErrorMessage,
  formatConstraintRange,
  formatParamPlaceholder,
  shouldShowParamError,
  onChange,
  onBlur,
  disabled,
}: ParameterInputProps) {
  const errorMsg = getParamErrorMessage(param.name);
  const showError = shouldShowParamError(param.name);
  const displayError = !!errorMsg && showError;
  const rangeLabel = formatConstraintRange(param.name);
  const placeholderText = formatParamPlaceholder(param.name);
  const isNumeric = isNumericParam(param.name);
  const min = param.constraints?.min;
  const max = param.constraints?.max;
  const normalizedType = param.type.toLowerCase();
  const isIntegerType = ["int", "integer"].some((k) => normalizedType.includes(k));

  return (
    <div className="flex flex-col">
      <label className="text-sm font-medium text-slate-900 mb-1">
        {param.name}
        {rangeLabel ? <span className="text-slate-500"> ({rangeLabel})</span> : null}
        {param.required && <span className="text-red-600">*</span>}
      </label>
      <input
        type={isNumeric ? "number" : "text"}
        inputMode={isNumeric ? "decimal" : undefined}
        pattern={isNumeric && !isIntegerType ? "^-?\\d+(\\.\\d{1,2})?$" : undefined}
        name={param.name}
        placeholder={placeholderText}
        className={`w-full rounded-xl border px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
          displayError
            ? "border-red-500 bg-red-50 focus:border-red-500"
            : "border-slate-300 bg-white focus:border-slate-400"
        }`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        title={param.description || (disabled ? "Select columns and an algorithm to edit" : "")}
        min={min !== undefined ? String(min) : undefined}
        max={max !== undefined ? String(max) : undefined}
        step={isNumeric ? (isIntegerType ? "1" : "0.01") : undefined}
      />

      {displayError ? (
        <p className="text-xs text-red-600 mt-1 font-medium">{errorMsg}</p>
      ) : null}

      {!displayError && param.description ? (
        <p className="text-xs text-slate-500 mt-1">{param.description}</p>
      ) : null}

      {!displayError && (typeof min === "number" || typeof max === "number") ? (
        <p className="text-xs text-slate-400 mt-1">
          {`Example of filling: ${
            typeof min === "number" && typeof max === "number"
              ? `${min} to ${max}`
              : typeof min === "number"
              ? `${min} or more`
              : `${max} or less`
          }`}
        </p>
      ) : null}
    </div>
  );
}
