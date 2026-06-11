import { ReactNode } from "react"

interface FormBoxProps {
  label?: string, 
  children: ReactNode,
}

export default function FormBox({ label, children }: FormBoxProps) {
  return (
    <div className="flex flex-col gap-8 bg-white rounded-2xl shadow-xl border border-slate-200 p-5 sm:p-8 sm:px-10 text-left w-full pb-10 sm:pb-15">
      {label && <p className="text-slate-900 font-bold text-xl sm:text-2xl">{label}</p>}

      <div className="flex flex-col gap-2">
        {children}
      </div>
    </div>
  )
}