interface FormInputFieldProps {
    name: string,
    label: string,
    error: boolean,
    errorDetails?: string
}

export default function FormInputField({name, label, error, errorDetails}: FormInputFieldProps){
    const inputClassName = "w-full px-4 py-3 rounded-lg text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all " 
    const normalInputBorders = "border border-2 border-slate-200";
    const errorInputBorders = "border border-red-500"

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