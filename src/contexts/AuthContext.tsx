"use client"

import { User } from "@/models/user";
import { getAuthTokenFromCookies } from "@/utils/auth";
import { createContext, useContext, ReactNode, useCallback, useEffect, useState } from "react";


interface AuthState {
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    refresh: () => Promise<void>
}


const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({children}: {children: ReactNode}){
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const fetchUser = useCallback(async () => {
        try {
            const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
            const accessToken = await getAuthTokenFromCookies();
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
            setUser(data);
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

export function useAuth(): AuthState {
    const ctx = useContext(AuthContext);
    if (!ctx){
        throw new Error ("useAuth must be used inside <AuthProvider>");
    }
    return ctx;
}


