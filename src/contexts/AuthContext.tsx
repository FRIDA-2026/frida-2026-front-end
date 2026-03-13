"use client"

import { User } from "@/models/user";
import { createContext, ReactNode, useCallback, useEffect, useState } from "react";

interface AuthState {
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    refresh: () => Promise<void>
}

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`)
    if (parts.length === 2) return parts.pop()?.split(";").shift();
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({children}: {children: ReactNode}){
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const fetchUser = useCallback(async () => {
        try {
            const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
            const accessToken = getCookie("access_token");
            console.log(accessToken)
            const res = await fetch(`${BACKEND_URL}/api/v1/users/me`, {
                method: "GET",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`
                },
                signal: AbortSignal.timeout(8000),
            })

            if (!res.ok) {
                setUser(null);
                return
            }

            const data = await res.json();
            console.log(data)
            setUser(data.user)
        } catch (e) {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, [])

    useEffect(() => {
        fetchUser();
    }, [fetchUser])

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                refresh: fetchUser
            }}
        >
        {children}
        </AuthContext.Provider>
    )
}


