import { NextRequest, NextResponse } from 'next/server';
import { clearSessionAndRedirect } from './lib/auth/proxyHelper';
import { StoredCookies } from './models/auth/StoredCookies';
import { refreshTokens } from './services/auth/refreshTokenService';

const PROTECTED_ROUTES = {
  '/admin': ['ADMIN'],
  '/account': ['CLIENT', 'ADMIN'],
  '/datasets': ['CLIENT', 'ADMIN'],
  '/certificates': ['CLIENT', 'ADMIN'],
};

const NON_SESSIONED_ROUTES = [
  '/login',
  '/register',
  '/activate',
  '/recovery',
  '/recovery/reset-password',
];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Extract current auth state from cookies
  const initialAccessToken = request.cookies.get(
    StoredCookies.access_token,
  )?.value;
  const refreshToken = request.cookies.get(StoredCookies.refresh_token)?.value;
  const initialRole = request.cookies.get(StoredCookies.role)?.value;

  const isNonSessionedRoute = NON_SESSIONED_ROUTES.includes(path);
  const allowedRoles = Object.entries(PROTECTED_ROUTES).find(([route]) =>
    path.startsWith(route),
  )?.[1];

  // Prevent logged-in users from accessing auth pages
  if (initialAccessToken && isNonSessionedRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Trigger token refresh if access token expired but refresh token is valid
  const needsRefresh = !initialAccessToken && !!refreshToken;
  const refreshData = needsRefresh ? await refreshTokens(refreshToken) : null;

  // Resolve the actual tokens to be used in this request
  const finalAccessToken = refreshData
    ? refreshData.access_token
    : initialAccessToken;
  const finalRole = refreshData ? refreshData.role : initialRole;

  // Enforce route protection and role validation
  if (allowedRoles) {
    if (!finalAccessToken) {
      return clearSessionAndRedirect(request, path);
    }

    if (!finalRole || !allowedRoles.includes(finalRole)) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Fast path: If no refresh was needed, proceed normally
  if (!refreshData) {
    return NextResponse.next();
  }

  // Forward new tokens to downstream Server Components via request headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(
    'Cookie',
    `${StoredCookies.access_token}=${refreshData.access_token}; ${StoredCookies.refresh_token}=${refreshData.refresh_token}; ${StoredCookies.role}=${refreshData.role}`,
  );

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const proto = request.headers.get('x-forwarded-proto') ?? 'http';

  const baseOptions = {
    httpOnly: true,
    secure: proto === 'https',
    sameSite: 'lax' as const,
    path: '/',
  };

  // Save the newly generated tokens in the user's browser
  response.cookies.set(StoredCookies.access_token, refreshData.access_token, {
    ...baseOptions,
    maxAge: refreshData.access_token_expires_in,
  });

  response.cookies.set(StoredCookies.refresh_token, refreshData.refresh_token, {
    ...baseOptions,
    maxAge: refreshData.refresh_token_expires_in,
  });

  response.cookies.set(StoredCookies.role, refreshData.role, {
    ...baseOptions,
    maxAge: refreshData.refresh_token_expires_in,
  });

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico).*)'],
};
