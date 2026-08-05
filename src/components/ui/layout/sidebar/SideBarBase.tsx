'use client';

import { ChevronFirst, ChevronLast } from 'lucide-react';
import { createContext, ReactNode, useSyncExternalStore } from 'react';
import SideLogo from './SideLogo';

export const SidebarContext = createContext<boolean>(true);

const SIDEBAR_PREFERENCE_KEY = 'frida.sidebar-expanded';

// ponytail: single sidebar instance; a module-level listener set is enough
const listeners = new Set<() => void>();

function subscribeToSidebarPreference(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

// Safe with useSyncExternalStore: getServerSnapshot keeps hydration stable
function getSidebarPreference(): boolean {
  return localStorage.getItem(SIDEBAR_PREFERENCE_KEY) !== 'false';
}

interface SideBarProps {
  children: ReactNode;
  footer?: ReactNode;
}

export default function SideBarBase({ children, footer }: SideBarProps) {
  const expanded = useSyncExternalStore(
    subscribeToSidebarPreference,
    getSidebarPreference,
    () => true,
  );

  const toggleSidebar = () => {
    localStorage.setItem(
      SIDEBAR_PREFERENCE_KEY,
      String(!getSidebarPreference()),
    );
    listeners.forEach((onChange) => onChange());
  };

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
          onClick={toggleSidebar}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          type="button"
        >
          {expanded ? <ChevronFirst /> : <ChevronLast />}
        </button>
      </div>

      <SidebarContext.Provider value={expanded}>
        <ul className="flex flex-col px-3">{children}</ul>
      </SidebarContext.Provider>

      {footer && (
        <SidebarContext.Provider value={expanded}>
          <div className="mt-auto border-t px-3 py-2">{footer}</div>
        </SidebarContext.Provider>
      )}
    </nav>
  );
}
