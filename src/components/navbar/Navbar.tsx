"use client"

import { useRouter } from "next/navigation";
import AuthArea from "./AuthArea";
import { useEffect, useState } from "react";

export default function Navbar(){
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  
  useEffect(() => {
    function handleScroll(){
      if (window.scrollY>10){
        setIsScrolled(true);
      } else {
        setIsScrolled(false)
      }
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])
  
  useEffect(() => {
    function handleScroll(){
      if (window.scrollY>10){
        setIsScrolled(true);
      } else {
        setIsScrolled(false)
      }
    }
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])
  
  const defaultClassName = "flex bg-background transition-all duration-300 items-center h-22 w-full px-14 py-5 gap-5 fixed top-0 left-0 z-50";
  const scrolledClassName = defaultClassName + " shadow-lg"
  
  return (
      <div
        className={isScrolled ? scrolledClassName : defaultClassName}
      >
          <button 
              className="text-neutral-900 font-semibold text-lg cursor-pointer px-5 py-2"
              onClick={() => router.push("/")}
          >Frida-2026</button>

          <div className="flex gap-4 ml-auto">
              <AuthArea />
          </div>
      </div>
  )
}