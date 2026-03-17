"use client";

import { useState } from "react";

interface FormInputFieldProps {
    name: string,
    label: string,
    error: boolean,
    errorDetails?: string,
    isSecret?: boolean,
}

export default function FormInputField({name, label, error, errorDetails, isSecret = false}: FormInputFieldProps){
    const inputClassName = "w-full px-4 py-3 rounded-lg text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all " 
    const normalInputBorders = "border border-2 border-slate-200";
    const errorInputBorders = "border border-red-500";

    let hide: boolean;
    if (isSecret) {
        hide = true;
    } else {
        hide = false;
    }

    const [ isCensored, setIsCensored ] = useState<boolean>(hide);
    function toggleCensor(){
        setIsCensored(!isCensored);
    }

    if (hide){
        return (
            <>
            <div className="flex-1">
                <p className="text-slate-900 font-semibold">{label}</p>
                <input
                    name={name}
                    type={
                        isCensored
                        ? "password"
                        : undefined
                    }
                    className={
                        error
                        ? inputClassName + errorInputBorders
                        : inputClassName + normalInputBorders
                    }
                />
                <button type="button" onClick={toggleCensor}
                    className="text-slate-900"
                >Show</button>
                <p className="text-red-500 text-sm">{errorDetails}</p>
            </div>
        </>)
    } else {
        return (
            <>
            <div className="flex-1">
                <p className="text-slate-900 font-semibold">{label}</p>
                <input
                    name={name}
                    className={
                        error
                        ? inputClassName + errorInputBorders
                        : inputClassName + normalInputBorders
                    }
                />
                <p className="text-red-500 text-sm">{errorDetails}</p>
            </div>
        </>
        )
    }
}