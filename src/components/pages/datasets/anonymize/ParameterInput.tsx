'use client';
import { Input } from '@/components/ui/shadcn/input';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';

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
  const isIntegerType = ['int', 'integer'].some((k) =>
    normalizedType.includes(k),
  );

  return (
    <div className="flex flex-col gap-5">
      <label className="text-muted-foreground text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
        {param.name}
        {rangeLabel ? (
          <span className="text-muted-foreground"> ({rangeLabel})</span>
        ) : null}
        {param.required && <span className="text-destructive">*</span>}
      </label>

      <div className="flex flex-col gap-1">
        <Input
          type={isNumeric ? 'number' : 'text'}
          inputMode={isNumeric ? 'decimal' : undefined}
          pattern={
            isNumeric && !isIntegerType ? '^-?\\d+(\\.\\d{1,2})?$' : undefined
          }
          name={param.name}
          placeholder={placeholderText}
          aria-invalid={displayError || undefined}
          data-error={displayError ? 'true' : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          title={
            param.description ||
            (disabled ? 'Select columns and an algorithm to edit' : '')
          }
          min={min !== undefined ? String(min) : undefined}
          max={max !== undefined ? String(max) : undefined}
          step={isNumeric ? (isIntegerType ? '1' : '0.01') : undefined}
        />

        {displayError ? (
          <p className="text-xs text-destructive mt-0.5">{errorMsg}</p>
        ) : null}

        {!displayError && param.description ? (
          <p className="text-sm text-muted-foreground">{param.description}</p>
        ) : null}

        {!displayError &&
        (typeof min === 'number' || typeof max === 'number') ? (
          <p className="text-sm text-muted-foreground">
            {`Example of filling: ${
              typeof min === 'number' && typeof max === 'number'
                ? `${min} to ${max}`
                : typeof min === 'number'
                  ? `${min} or more`
                  : `${max} or less`
            }`}
          </p>
        ) : null}
      </div>
    </div>
  );
}
