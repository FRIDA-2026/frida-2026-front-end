import Image from "next/image";

interface SideLogoProps {
  expanded: boolean
}

export default function SideLogo({expanded}: SideLogoProps) {
  return (
    <div
      className={`flex gap-2 items-center transition-all overflow-hidden pl-1
        ${
        expanded
          ? " "
          : "hidden"
        }`
      }
    >
      <Image
        src={"/navbar/logo.svg"}
        alt="Frida 2026"
        height={32}
        width={32}
      />
      <div className="font-semibold flex gap-1 text-lg">
        <span>Frida</span>
        <span className="text-[#005FC9]">2026</span>
      </div>
    </div>
  )
}