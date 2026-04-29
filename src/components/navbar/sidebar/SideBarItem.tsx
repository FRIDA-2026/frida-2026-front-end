"use client"

import { useContext } from "react"
import { SidebarContext } from "./SideBar"
import Image from "next/image";
import { useRouter } from "next/navigation";

interface SidebarItemProps {
  label: string, 
  iconPath: string,
  altText: string,
  route: string,
}
export default function SideBarItem({ label, iconPath, altText, route }: SidebarItemProps) {
  const router = useRouter()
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
      
      onClick={() => router.push(route)}
    >
      <Image
        src={iconPath}
        alt={altText}
        width={24}
        height={24}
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