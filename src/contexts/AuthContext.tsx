"use client"

import type { User } from "@/models/user";
import {
  createContext,
  useContext,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiClientFetch } from "@/lib/apiClientFetch";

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
      const data = await apiClientFetch<User | null>("/api/me", {
        method: "GET",
      });

      setUser(data);
    } catch {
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
    refresh: fetchUser,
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


