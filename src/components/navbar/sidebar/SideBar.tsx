"use client"

import { ChevronFirst, ChevronLast } from "lucide-react";
import { createContext, ReactNode, useEffect, useState } from "react";
import SideLogo from "./SideLogo";
import { usePathname, useSearchParams } from "next/navigation";

export const SidebarContext = createContext<boolean>(false);

interface SideBarProps {
  children: ReactNode
}

export default function SideBar({ children }: SideBarProps) {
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
    <aside className="h-screen fixed top-0 left-0 z-10">
      <nav className="h-full flex flex-col bg-white border-r shadow-sm">
        <div className={`p-4 my-2 flex justify-between items-center ${expanded ? "w-68" : ""}`}>
          <SideLogo expanded={expanded}/>
          <button
            className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 hover:cursor-pointer"
            onClick={() => setExpanded(!expanded)}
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
    </aside>
  )
}

