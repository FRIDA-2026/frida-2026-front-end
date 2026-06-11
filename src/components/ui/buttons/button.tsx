import { MouseEventHandler } from "react"

interface ButtonProps {
  label: string,
  disabled?: boolean,
  onClick?: MouseEventHandler<HTMLButtonElement>,
  type?: "primary" | "secondary",
}

export default function Button({ label, disabled = false, onClick = undefined, type = "primary"}: ButtonProps) {
  const baseClassName = "w-full py-3 px-4 rounded-lg hover:cursor-pointer ease-in-out duration-300 transition-all "
  const disabledClassName = "w-full bg-slate-400 text-white font-bold py-3 px-4 rounded-lg ease-in-out duration-300 transition-all"
  let enabledClassName = ""

  if (type === "primary") {
    enabledClassName = baseClassName + "text-white font-bold bg-blue-600 hover:bg-blue-700 shadow-md hover:scale-102 hover:shadow-xl active:scale-99"
  } else {
    enabledClassName = baseClassName + "border-2 border-slate-200 text-sm hover:bg-slate-200"
  }

   return (
     <button 
       disabled={disabled}
       onClick={onClick}
        className={
          (disabled)
          ? disabledClassName
          : enabledClassName
        }
    >
      {label}
    </button>
  )
  
}