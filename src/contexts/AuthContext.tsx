"use client"

import { User } from "@/models/user";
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
            const res = await fetch("/api/me");
            const data = await res.json();
            setUser(data);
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


