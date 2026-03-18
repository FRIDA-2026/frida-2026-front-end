interface RequirementCircleProps {
    label: string,
    check: boolean,
}

export default function RequirementCircle({ label, check }: RequirementCircleProps){
    const uncheckedClassNames = "h-4 w-4 rounded-full border border-slate-500 transition-all duration-300";
    const checkedClassNames = "h-4 w-4 rounded-full bg-blue-500 flex items-center justify-center transition-all duration-300"

    return (
        <div className="flex gap-2 items-center">
            <div className={check ? checkedClassNames : uncheckedClassNames}>
            </div>
            <p className="text-slate-800">{label}</p>
        </div>
    )

}