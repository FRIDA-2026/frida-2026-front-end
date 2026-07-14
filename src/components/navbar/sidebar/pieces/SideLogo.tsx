import Image from 'next/image';

interface SideLogoProps {
  expanded: boolean;
}

export default function SideLogo({ expanded }: SideLogoProps) {
  return (
    <div
      className={`flex gap-3 items-center transition-all overflow-hidden pl-2
        ${expanded ? ' ' : 'hidden'}`}
    >
      <Image
        src={'/navbar/logo.svg'}
        alt="Frida 2026"
        height={32}
        width={32}
        className={'-ml-1'}
      />
      <div className="font-semibold flex gap-1 text-lg ml-0.5">
        <span>Frida</span>
        <span className="text-brand">2026</span>
      </div>
    </div>
  );
}
