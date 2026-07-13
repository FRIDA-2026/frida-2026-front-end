import React, { ReactNode, useEffect, useState } from 'react';

interface AdderShellProps {
  title: string;
  children: ReactNode;
  onSave: () => boolean;
  onOpen?: () => void;
}

export default function AdderShell({
  title,
  children,
  onSave,
  onOpen,
}: AdderShellProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [shouldAnimate, setShouldAnimate] = useState<boolean>(false);

  useEffect(() => {
    function resetSetShouldAnimate() {
      setShouldAnimate(false);
    }

    if (isOpen) {
      const id = requestAnimationFrame(() => setShouldAnimate(true));
      return () => cancelAnimationFrame(id);
    } else {
      resetSetShouldAnimate();
    }
  }, [isOpen]);

  function handleOpen() {
    onOpen?.();
    setIsOpen(true);
  }

  function handleSave() {
    if (onSave()) {
      setIsOpen(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={handleOpen}
        className="rounded-sm text-white transition-all duration-300 hover:bg-brand-dark bg-brand py-3 px-4 font-bold cursor-pointer"
      >
        + Add {title}
      </button>

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div
            className={`flex flex-col gap-3 px-6 bg-popover border border-input rounded-sm w-[90vw] sm:w-[70vw] md:w-1/2 lg:w-1/3 duration-300 ${shouldAnimate ? 'animate-fade-up' : 'opacity-0'}`}
            onKeyDown={handleKeyDown}
          >
            <div className="flex border-b py-5">
              <h1 className="font-semibold text-lg">Add {title}</h1>
              <button
                type="button"
                className="ml-auto cursor-pointer"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                x
              </button>
            </div>

            <div className="py-5">{children}</div>

            <div className="flex border-t py-5">
              <div className="flex ml-auto gap-5">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="py-3 px-4 border border-input rounded-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="py-3 px-4 rounded-sm bg-brand text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
