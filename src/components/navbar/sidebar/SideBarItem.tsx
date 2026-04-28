"use client"

import { useContext } from "react"
import { SidebarContext } from "./SideBar"

interface SidebarItemProps {
  label: string, 
}
 export default function SideBarItem({label}: SidebarItemProps) {
  const expanded = useContext(SidebarContext);
  const active = false
  return (
    <li
      className={`
        relative flex items-center py-2 px-3 my-1
        font-medium rounded-md cursor-pointer
        transition-colors
        ${
          active 
          ? "bg-linear-to-tr from-indigo-200 to-indigo-100 text-indigo-800"
          : "hover:bg-indigo-50 text-gray-600"
        }
        `}
    >
      <span
        className={
          `overflow-hidden transition-all ${
            expanded ? "w-52 ml-3" : "w-0"
          }`}
      >
        {label}
      </span>
    </li>
  )
}