"use client"

import { ChevronFirst, ChevronLast } from "lucide-react";
import { createContext, ReactNode, useEffect, useState } from "react";
import SideLogo from "./SideLogo";
import { usePathname, useSearchParams } from "next/navigation";

export const SidebarContext = createContext<boolean>(false);

interface SideBarProps {
  children: ReactNode
}

export default function SideBarBase({ children }: SideBarProps) {
  const [expanded, setExpanded] = useState<boolean>(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  useEffect(() => {
    function untoggleSidebar() {
      setExpanded(false)
    }
    untoggleSidebar()
  }, [pathname, searchParams])
  
  return (
    <nav
      className="h-full min-w-16 z-10 flex flex-col bg-white border-r
      shadow-sm transition-all duration-300"
    >
      <div
        className={`p-4 my-2 flex justify-between items-center 
        ${expanded ? "w-68" : "20"}`}
      >
        <SideLogo expanded={expanded} />
        <button
          className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 
          hover:cursor-pointer"
          onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          type="button"
        >
          {expanded ? <ChevronFirst /> : <ChevronLast />}
        </button>
      </div>
        
      <SidebarContext.Provider value={expanded}>
        <ul className="flex flex-col px-3">
          {children}
        </ul>
      </SidebarContext.Provider>
    </nav>
  )
}

