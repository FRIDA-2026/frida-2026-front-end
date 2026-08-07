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
      className={`h-full shrink-0 z-10 flex flex-col bg-card border-r
      shadow-sm transition-all duration-300 overflow-hidden ${
        expanded ? 'w-68' : 'w-16'
      }`}
    >
      <div
        className={`flex items-center w-full mt-2 mb-5 py-2 ${
          expanded ? 'px-4 justify-between' : 'px-2 justify-center'
        }`}
      >
        <SideLogo expanded={expanded} />
        <button
          className="p-2 rounded-lg bg-muted
          hover:cursor-pointer shrink-0"
          onClick={toggleSidebar}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          type="button"
        >
          {expanded ? <ChevronFirst /> : <ChevronLast />}
        </button>
      </div>

      <SidebarContext.Provider value={expanded}>
        <ul className="flex flex-col gap-2 px-3">{children}</ul>
      </SidebarContext.Provider>

      {footer && (
        <SidebarContext.Provider value={expanded}>
          <div className="mt-auto border-t px-3 py-2">{footer}</div>
        </SidebarContext.Provider>
      )}
    </nav>
  );
}
