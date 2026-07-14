'use client';

import { flushSync } from 'react-dom';

import { handleLogout } from '@/actions/auth/handleLogout';
import { getMeClient } from '@/services/user/getMeClientService';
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

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialAuthenticated = false,
}: {
  children: ReactNode;
  initialAuthenticated?: boolean;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialAuthenticated);
  const [authResolved, setAuthResolved] = useState<boolean>(false);

  const router = useRouter();
  const pathname = usePathname();

  const fetchUser = useCallback(async () => {
    try {
      const data = await getMeClient();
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

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
