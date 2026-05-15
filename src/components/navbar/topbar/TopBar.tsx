"use client"

import AuthArea from "./AuthArea";

export default function TopBar(){
  const defaultClassName = "flex transition-all duration-300 items-center h-22 w-full px-14 py-5 gap-5 fixed top-0 left-0 z-9 bg-[var(--background)]";
  
  return (
      <div
        className={defaultClassName}
      >
          <div className="flex gap-4 ml-auto">
              <AuthArea />
          </div>
      </div>
  )
}