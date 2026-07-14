'use client';

import { ChevronFirst, ChevronLast } from 'lucide-react';
import { createContext, ReactNode, useEffect, useState } from 'react';
import SideLogo from './SideLogo';
import { usePathname, useSearchParams } from 'next/navigation';

export const SidebarContext = createContext<boolean>(false);

interface SideBarProps {
  children: ReactNode;
}

export default function SideBarBase({ children }: SideBarProps) {
  const [expanded, setExpanded] = useState<boolean>(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    function untoggleSidebar() {
      setExpanded(false);
    }
    untoggleSidebar();
  }, [pathname, searchParams]);

  return (
    <nav
      className="h-full min-w-16 shrink-0 z-10 flex flex-col bg-card border-r
      shadow-sm transition-all duration-300 overflow-hidden"
    >
      <div
        className={`p-4 my-2 flex justify-between items-center 
        ${expanded ? 'w-68' : 'w-16'}`}
      >
        <SideLogo expanded={expanded} />
        <button
          className="p-1.5 rounded-lg bg-muted hover:bg-accent 
          hover:cursor-pointer shrink-0"
          onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          type="button"
        >
          {expanded ? <ChevronFirst /> : <ChevronLast />}
        </button>
      </div>

      <SidebarContext.Provider value={expanded}>
        <ul className="flex flex-col px-3">{children}</ul>
      </SidebarContext.Provider>
    </nav>
  );
}
