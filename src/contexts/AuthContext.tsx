"use client"

import { handleLogout } from '@/actions/auth/handleLogout';
import { apiClientFetch } from '@/lib/apiClientFetch';
import type { User } from '@/models/user';
import {
  createContext,
  useContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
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
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await handleLogout();
  }, []);

  useEffect(() => {
    fetchUser();

    const handleAuthExpire = () => {
      setUser(null);
    };

    window.addEventListener('auth:expire', handleAuthExpire);
    return () => window.removeEventListener('auth:expire', handleAuthExpire);
  }, [fetchUser]);

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      refresh: fetchUser,
      logout,
    }),
    [user, isLoading, fetchUser, logout],
  );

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
