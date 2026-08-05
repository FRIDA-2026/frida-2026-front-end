'use client';

import { flushSync } from 'react-dom';

import { handleLogout } from '@/actions/auth/handleLogout';
import { apiClientFetch, ApiClientError } from '@/lib/apiClientFetch';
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
  refresh: () => Promise<User | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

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

  const fetchUser = useCallback(async (): Promise<User | null> => {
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
      return data;
    } catch (error) {
      // /api/me only answers 401 when the refresh token is also invalid; a
      // network/5xx failure must not blank a still-valid session.
      if (error instanceof ApiClientError && error.status === 401) {
        setUser(null);
      }
      return null;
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

  // Re-entrancy guard: /api/me can itself answer 401 and dispatch auth:expire
  // again while we are already verifying. Without this, a dead session loops.
  const verifyingRef = useRef(false);

  useEffect(() => {
    // Re-fetch on every navigation: AuthProvider mounts once at app load (often
    // logged out), so without this the sidebar user stays empty after a
    // client-side login/logout redirect until a full reload.
    fetchUser();
    const handleAuthExpire = async () => {
      // Only act if a user session existed: without this guard, a 401 from
      // /api/me on a logged-out 404 page would loop forever.
      if (!userRef.current) return;
      if (verifyingRef.current) return;

      verifyingRef.current = true;
      try {
        // A stale 401 (e.g. token rotated mid-flight) does not mean the session
        // is dead; /api/me recovers it. Blank the sidebar only when /api/me
        // confirms the session is gone, then re-render so guarded pages redirect.
        const confirmed = await fetchUser();
        if (!confirmed) {
          router.refresh();
        }
      } finally {
        verifyingRef.current = false;
      }
    };

    window.addEventListener('auth:expire', handleAuthExpire);
    return () => window.removeEventListener('auth:expire', handleAuthExpire);
  }, [fetchUser, router, pathname]);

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
