"use client"

import { useRouter } from "next/navigation";
import AuthArea from "./AuthArea";

export default function Navbar(){
    const router = useRouter();

    return (
        <div
            className="flex bg-background items-center h-22 w-full px-14 py-5 gap-5 fixed top-0 left-0 z-50"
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