import { NextRequest, NextResponse } from 'next/server';
import { clearSessionAndRedirect } from './lib/auth/proxyHelper';
import { getAllowedRoles, isPublicRoute } from './lib/auth/routeAccess';
import { StoredCookies } from './models/auth/StoredCookies';
import { refreshTokens } from './services/auth/refreshTokenService';

// JWT payloads are base64url-encoded; decode the exp claim to detect expiry
// without verifying the signature (the backend remains the source of truth)
function isAccessTokenExpired(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const payloadBase64 = (token.split('.')[1] ?? '')
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const payload = JSON.parse(atob(payloadBase64)) as { exp?: number };
    return (
      typeof payload.exp === 'number' &&
      payload.exp * 1000 <= Date.now() + 10_000
    );
  } catch {
    // Undecodable token: force the refresh flow so the session recovers or ends
    return true;
  }
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public assets (public/ folder) are served without a session
  if (
    /\.(?:svg|png|jpe?g|gif|webp|ico|txt|xml|webmanifest|woff2?)$/.test(path)
  ) {
    return NextResponse.next();
  }

  // Extract current auth state from cookies
  const initialAccessToken = request.cookies.get(
    StoredCookies.access_token,
  )?.value;
  const refreshToken = request.cookies.get(StoredCookies.refresh_token)?.value;
  const initialRole = request.cookies.get(StoredCookies.role)?.value;

  const isPublic = isPublicRoute(path);
  const allowedRoles = getAllowedRoles(path);

  // Logged-in users don't see auth pages
  if (initialAccessToken && isPublic) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Trigger token refresh when the access token is missing or expired
  const needsRefresh =
    !!refreshToken &&
    (!initialAccessToken || isAccessTokenExpired(initialAccessToken));
  const refreshData = needsRefresh ? await refreshTokens(refreshToken) : null;

  // A refresh attempt that failed means the session is no longer valid
  const sessionValid = !needsRefresh || !!refreshData;

  // Resolve the actual tokens to be used in this request
  const finalAccessToken = refreshData
    ? refreshData.access_token
    : initialAccessToken;
  const finalRole = refreshData ? refreshData.role : initialRole;

  // Every non-public route requires a valid session
  if (!isPublic) {
    if (!sessionValid || !finalAccessToken) {
      return clearSessionAndRedirect(request, path);
    }

    // Role-restricted routes: hide existence from users without access
    if (allowedRoles && (!finalRole || !allowedRoles.includes(finalRole))) {
      return NextResponse.rewrite(new URL('/404', request.url));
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
