import { ReactNode, useState } from "react";

interface AdderShellProps {
  title: string;
  children: ReactNode;
  onSave: () => boolean;
  onOpen?: () => void;
}

export default function AdderShell({ title, children, onSave, onOpen }: AdderShellProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  
  function handleOpen() {
    onOpen?.();
    setIsOpen(true);
  }
  
  function handleSave() {
    if (onSave()) { setIsOpen(false) }
  }
  
  return (
    <div className="flex flex-col">
      <button
        type="button" onClick={handleOpen}
        className="rounded-sm text-white bg-[#005FC9] py-3 px-4 font-bold cursor-pointer"
      >+ Add {title}</button>

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="flex flex-col gap-3 px-6 bg-white border border-slate-300 rounded-sm w-[90vw] sm:w-[70vw] md:w-1/2 lg:w-1/3">
            <div className="flex border-b py-5">
              <h1 className="font-semibold text-lg">Add {title}</h1>
              <button type="button" className="ml-auto cursor-pointer" onClick={() => setIsOpen(false)}>x</button>
            </div>

            <div className="py-5">{children}</div>

            <div className="flex border-t py-5">
              <div className="flex ml-auto gap-5">
                <button type="button" onClick={() => setIsOpen(false)} className="py-3 px-4 border border-slate-300 rounded-sm cursor-pointer">Cancel</button>
                <button type="button" onClick={handleSave} className="py-3 px-4 rounded-sm bg-[#005FC9] text-white cursor-pointer">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}