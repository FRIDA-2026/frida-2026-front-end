'use client';

import Image from 'next/image';
import type { ChangeEventHandler, InputHTMLAttributes } from 'react';
import { useId, useState } from 'react';

interface FormInputFieldProps {
  name: string;
  label: string;
  error?: boolean;
  isTextArea?: boolean;
  errorDetails?: string;

  value?: string | number | readonly string[];
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;

  /** Optional input attributes */
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  autoComplete?: InputHTMLAttributes<HTMLInputElement>['autoComplete'];
  placeholder?: InputHTMLAttributes<HTMLInputElement>['placeholder'];
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];

  /** If true, show eye toggle and default to password */
  isSecret?: boolean;

  disabled?: boolean;
  required?: boolean;
}

export default function FormInputField({
  name,
  label,
  error,
  errorDetails,
  isSecret,
  onChange,
  value,
  type,
  autoComplete,
  placeholder,
  inputMode,
  disabled,
  required,
  isTextArea = false,
}: FormInputFieldProps) {
  const inputBase =
    'flex w-full px-4 py-3 rounded-lg text-foreground outline-none transition-all ';
  const normalInputBorders =
    'border border-input focus-within:ring-1 focus-within:ring-brand focus-within:border-brand';
  const errorInputBorders =
    'border border-destructive focus-within:ring-1 focus-within:ring-destructive';

  const hide = isSecret ?? false;
  const [isCensored, setIsCensored] = useState<boolean>(hide);
  const eyeSvgPath = isCensored
    ? '/FormInputField/eye-closed-svgrepo-com.svg'
    : '/FormInputField/eye-svgrepo-com.svg';

  const inputId = useId();
  const errorId = `${inputId}-error`;

  const resolvedType: InputHTMLAttributes<HTMLInputElement>['type'] = hide
    ? isCensored
      ? 'password'
      : 'text'
    : (type ?? 'text');

  function toggleCensor() {
    setIsCensored((v) => !v);
  }

  if (isTextArea) {
    return (
      <div className="flex-1 min-w-0 w-full">
        <div className="flex flex-col gap-3">
          <label htmlFor={inputId} className="text-foreground font-semibold">
            {label}
          </label>

          <div
            className={
              error
                ? inputBase + ' min-h-36 ' + errorInputBorders
                : inputBase + ' min-h-36 ' + normalInputBorders
            }
          >
            <textarea
              id={inputId}
              name={name}
              onChange={onChange}
              value={value}
              autoComplete={autoComplete}
              placeholder={placeholder}
              inputMode={inputMode}
              disabled={disabled}
              required={required}
              aria-invalid={error || undefined}
              aria-describedby={error && errorDetails ? errorId : undefined}
              className="flex-1 min-w-0 w-full bg-transparent outline-none border-none resize-y min-h-30"
            />

            {hide && (
              <button
                type="button"
                onClick={toggleCensor}
                className="text-foreground ml-auto pl-2 bg-transparent hover:bg-transparent focus:outline-none"
              >
                <Image
                  src={eyeSvgPath}
                  alt={isCensored ? 'Show password' : 'Hide password'}
                  width={18}
                  height={18}
                />
              </button>
            )}
          </div>
        </div>

        {error && errorDetails ? (
          <p id={errorId} className="text-xs text-destructive mt-0.5">
            {errorDetails}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex-1 min-w-0 w-full">
      <div className="flex flex-col gap-3">
        <label htmlFor={inputId} className="text-foreground font-semibold">
          {label}
        </label>

        <div
          className={
            error
              ? inputBase + errorInputBorders
              : inputBase + normalInputBorders
          }
        >
          <input
            id={inputId}
            name={name}
            onChange={onChange}
            value={value}
            type={resolvedType}
            autoComplete={autoComplete}
            placeholder={placeholder}
            inputMode={inputMode}
            disabled={disabled}
            required={required}
            aria-invalid={error || undefined}
            aria-describedby={error && errorDetails ? errorId : undefined}
            className="flex-1 min-w-0 w-full bg-transparent outline-none border-none"
          />
          {hide && (
            <button
              type="button"
              onClick={toggleCensor}
              className="text-foreground ml-auto pl-2 bg-transparent hover:bg-transparent focus:outline-none"
            >
              <Image
                src={eyeSvgPath}
                alt={isCensored ? 'Show password' : 'Hide password'}
                width={18}
                height={18}
              />
            </button>
          )}
        </div>
      </div>

      {error && errorDetails ? (
        <p id={errorId} className="text-xs text-destructive mt-0.5">
          {errorDetails}
        </p>
      ) : null}
    </div>
  );
}
