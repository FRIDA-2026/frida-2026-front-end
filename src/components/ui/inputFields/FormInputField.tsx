"use client";
import { ChangeEventHandler, useState } from "react";
import Image from "next/image";

interface FormInputFieldProps {
    name: string,
    label: string,
    error: boolean,
    errorDetails?: string,
    isSecret?: boolean,
    onChange?: ChangeEventHandler<HTMLInputElement> | undefined,
    value?: string | number | readonly string[] | undefined,
}

export default function FormInputField({ name, label, error, errorDetails, isSecret, onChange, value }: FormInputFieldProps) {
    const inputClassName = "flex w-full px-4 py-3 rounded-lg text-slate-700 focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500 outline-none transition-all ";
    const normalInputBorders = "border-2 border-slate-200";
    const errorInputBorders = "border border-red-500";

    const hide = isSecret ?? false;
    const [isCensored, setIsCensored] = useState<boolean>(hide);
    const eyeSvgPath = isCensored ? "/FormInputField/eye-closed-svgrepo-com.svg" : "/FormInputField/eye-svgrepo-com.svg";

    function toggleCensor() {
        setIsCensored(!isCensored);
    }

    return (
        <div className="flex-1 min-w-0 w-full">
            <p className="text-slate-900 font-semibold">{label}</p>
            <div className={error ? inputClassName + errorInputBorders : inputClassName + normalInputBorders}>
                <input
                    name={name}
                    onChange={onChange}
                    value={value}
                    type={isCensored ? "password" : undefined}
                    className="flex-1 min-w-0 w-full bg-transparent outline-none border-none"
                />
                {hide && (
                    <button
                      type="button"
                      onClick={toggleCensor}
                      aria-label={isCensored ? "Show password" : "Hide password"}
                      className="text-slate-900 ml-auto pl-2"
                    >
              <Image src={eyeSvgPath} alt="Show/Hide Password" width={18} height={18} />
                    </button>
                )}
            </div>
            {error && <p className="text-red-500 text-sm">{errorDetails}</p>}
        </div>
    );
}