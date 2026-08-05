import type { UserRole } from '@/models/user';

export const PUBLIC_ROUTES = [
  '/login',
  '/register',
  '/activate',
  '/recovery',
  '/recovery/reset-password',
] as const;

export const ROLE_RESTRICTED_ROUTES: Record<string, readonly UserRole[]> = {
  '/admin': ['ADMIN'],
};

export function isPublicRoute(path: string): boolean {
  return (PUBLIC_ROUTES as readonly string[]).includes(path);
}

export function getAllowedRoles(path: string): readonly string[] | undefined {
  const entry = Object.entries(ROLE_RESTRICTED_ROUTES).find(([route]) =>
    path.startsWith(route),
  );
  return entry?.[1];
}
