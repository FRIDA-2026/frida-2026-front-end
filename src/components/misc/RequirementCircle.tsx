import Image from "next/image";

interface RequirementCircleProps {
    label: string,
    check: boolean,
}

export default function RequirementCircle({ label, check }: RequirementCircleProps){
    const uncheckedClassNames = "h-4 w-4 rounded-full border border-slate-900 transition-all duration-300";
    const checkedClassNames = "h-4 w-4 rounded-full bg-green-400 border border-slate-900 flex items-center justify-center transition-all duration-300"

    return (
        <div className="flex gap-2 items-center">
            <div className={check ? checkedClassNames : uncheckedClassNames}>
                {check &&
                    <Image src="/misc/checkmark-svgrepo-com.svg" width={10} height={10} alt=""/>
                }
            </div>
            <p className="text-slate-800">{label}</p>

        </div>
    )

}