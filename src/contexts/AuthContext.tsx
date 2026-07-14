'use client';

import { flushSync } from "react-dom";

import { handleLogout } from '@/actions/auth/handleLogout';
import { apiClientFetch } from '@/lib/apiClientFetch';
import type { User } from '@/models/user';
import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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

export function AuthProvider({ children, initialAuthenticated = false }: { children: ReactNode; initialAuthenticated?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialAuthenticated);
  const [authResolved, setAuthResolved] = useState<boolean>(false);

  const router = useRouter();
  const pathname = usePathname();

  const fetchUser = useCallback(async () => {
    try {
      const data = await apiClientFetch<User | null>('/api/me', {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
      setAuthResolved(true);
    }
  }, []);

  const logout = useCallback(async () => {
    flushSync(() => setUser(null));
    await handleLogout();
  }, []);

  useEffect(() => {
    const publicRoutes = ['/login', '/register', '/activate'];

    if (publicRoutes.includes(pathname) && user !== null) {
      setUser(null);
      router.refresh();
    }
  }, [pathname, user, router]);

  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    fetchUser();
    const handleAuthExpire = () => {
      // Only refresh if a user session existed — without this guard,
      // a 401 from /api/me on a logged-out 404 page triggers an infinite refresh loop
      if (!userRef.current) return;
      setUser(null);
      router.refresh();
    };

    window.addEventListener('auth:expire', handleAuthExpire);
    return () => window.removeEventListener('auth:expire', handleAuthExpire);
  }, [fetchUser, router]);

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated: authResolved ? !!user : initialAuthenticated,
      isLoading,
      refresh: fetchUser,
      logout,
    }),
    [user, isLoading, authResolved, fetchUser, logout, initialAuthenticated],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
