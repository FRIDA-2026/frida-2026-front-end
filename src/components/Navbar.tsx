"use client"

import { useAuth } from "@/contexts/AuthContext"
import { redirect } from "next/navigation"

export default function Navbar(){
    const { user, isAuthenticated, isLoading } = useAuth();

    return (
        <div
            className="flex items-center h-22 w-full bg-transparent px-14 py-5 gap-5"
        >
            <button 
                className="text-neutral-900 font-semibold text-lg cursor-pointer px-5 py-2"
                onClick={() => {redirect("/")}}
            >Frida-2026</button>

            <div className="flex gap-4 ml-auto">
                {isLoading && <div aria-hidden="true" />}

                {
                    isAuthenticated && !isLoading
                    ? <label className="font-semibold text-base text-neutral-900">Welcome back, {user?.first_name}</label>
                    : (<>
                        <button 
                            className="text-neutral-900 font-semibold text-base cursor-pointer
                            hover:bg-neutral-200 px-5 py-3 transition-all duration-300 rounded-xl"
                            onClick={() => {redirect("/login")}}
                        >Login</button>
                        <button 
                            className="bg-neutral-900 text-base font-semibold px-5 py-3 rounded-lg 
                            transition-all ease-in-out cursor-pointer duration-300 hover:bg-neutral-950 hover:scale-105 active:scale-95"
                            onClick={() => {redirect("/register")}} // not implemented yet
                        >Sign Up</button>
                    </>)
                }
            </div>
        </div>
    )
}