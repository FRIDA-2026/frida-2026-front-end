"use client"

import { User } from "@/models/user";
import { createContext, useContext, ReactNode, useCallback, useEffect, useState, useMemo } from "react";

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
          
          if (!res.ok) {
            throw new Error("Not signed in or server error");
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
  
    const contextValue = useMemo(() => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      refresh: fetchUser
    }), [user, isLoading, fetchUser])

    return (
        <AuthContext.Provider value={contextValue}>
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


