"use client"

import { useContext } from "react"
import { SidebarContext } from "./SideBar"
import Image from "next/image";

interface SidebarItemProps {
  label: string, 
  iconPath: string,
  altText: string
}
 export default function SideBarItem({label, iconPath, altText}: SidebarItemProps) {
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
          : "hover:bg-indigo-50 text-gray-800"
        }
        `}
    >
      <Image
        src={iconPath}
        alt={altText}
        width={28}
        height={28}
      />
      <span
        className={
          `overflow-hidden transition-all font-semibold ${
            expanded ? "w-52 ml-3" : "w-0"
          }`}
      >
        {label}
      </span>
    </li>
  )
}