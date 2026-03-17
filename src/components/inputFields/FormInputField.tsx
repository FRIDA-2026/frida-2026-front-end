"use client";

import { ChangeEventHandler, useState } from "react";
import Image from "next/image";

interface FormInputFieldProps {
    name: string,
    label: string,
    error: boolean,
    errorDetails?: string,
    isSecret?: boolean,
    onChange?: ChangeEventHandler<HTMLInputElement, HTMLInputElement> | undefined,
    value?: string | number | readonly string[] | undefined,
}

export default function FormInputField({name, label, error, errorDetails, isSecret, onChange, value}: FormInputFieldProps){
    const inputClassName = "flex w-full px-4 py-3 rounded-lg text-slate-700 focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500 outline-none transition-all " 
    const normalInputBorders = "border-2 border-slate-200";
    const errorInputBorders = "border border-red-500";

    let hide: boolean;
    if (isSecret) {
        hide = true;
    } else {
        hide = false;
    }
    
    const [ isCensored, setIsCensored ] = useState<boolean>(hide);
    const eyeSvgPath = isCensored  ? "/FormInputField/eye-closed-svgrepo-com.svg" : "/FormInputField/eye-svgrepo-com.svg";

    function toggleCensor(){
        setIsCensored(!isCensored);
    }

    if (hide){
        return (
            <>
            <div className="flex-1">
                <p className="text-slate-900 font-semibold">{label}</p>
                <div
                    className={
                        error
                        ? inputClassName + errorInputBorders
                        : inputClassName + normalInputBorders
                    }
                >
                    <input
                        name={name}
                        onChange={onChange}
                        value={value}
                        type={
                            isCensored
                            ? "password"
                            : undefined
                        }
                        className="flex-1 min-w-0 bg-transparent outline-none border-none"
                    />
                    <button type="button" onClick={toggleCensor}
                        className="text-slate-900 ml-auto pl-2"
                    >
                        <Image src={eyeSvgPath} alt="Show/Hide Password" width={18} height={18}/>
                    </button>


                </div>
                <p className="text-red-500 text-sm">{errorDetails}</p>
            </div>
        </>)
    } else {
        return (
            <>
            <div className="flex-1">
                <p className="text-slate-900 font-semibold">{label}</p>
                    <div
                        className={
                            error
                            ? inputClassName + errorInputBorders
                            : inputClassName + normalInputBorders
                        }
                    >
                        <input
                            onChange={onChange}
                            value={value}
                            name={name}
                            type={
                                isCensored
                                ? "password"
                                : undefined
                            }
                            className="flex-1 min-w-0 bg-transparent outline-none border-none"
                        />
                    </div>
                <p className="text-red-500 text-sm">{errorDetails}</p>
            </div>
        </>
        )
    }
}