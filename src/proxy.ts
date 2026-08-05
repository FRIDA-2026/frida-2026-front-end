import { NextRequest, NextResponse } from 'next/server';
import { clearSessionAndRedirect } from './lib/auth/proxyHelper';
import { getAllowedRoles, isPublicRoute } from './lib/auth/routeAccess';
import { StoredCookies } from './models/auth/StoredCookies';
import type { LoginResponse } from './models/LoginResponse';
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

function isStaticAssetPath(path: string): boolean {
  return /\.(?:svg|png|jpe?g|gif|webp|ico|txt|xml|webmanifest|woff2?)$/.test(
    path,
  );
}

function readSessionCookies(request: NextRequest) {
  return {
    initialAccessToken: request.cookies.get(StoredCookies.access_token)?.value,
    refreshToken: request.cookies.get(StoredCookies.refresh_token)?.value,
    initialRole: request.cookies.get(StoredCookies.role)?.value,
  };
}

function shouldRefresh(
  refreshToken: string | undefined,
  initialAccessToken: string | undefined,
): refreshToken is string {
  return (
    !!refreshToken &&
    (!initialAccessToken || isAccessTokenExpired(initialAccessToken))
  );
}

interface SessionAccess {
  isPublic: boolean;
  allowedRoles: readonly string[] | undefined;
  sessionValid: boolean;
  finalAccessToken: string | undefined;
  finalRole: string | undefined;
}

// Returns null when the request may proceed; otherwise the blocking response.
function enforceAccess(
  request: NextRequest,
  path: string,
  access: SessionAccess,
): NextResponse | null {
  if (access.isPublic) {
    return null;
  }
  if (!access.sessionValid || !access.finalAccessToken) {
    return clearSessionAndRedirect(request, path);
  }
  if (
    access.allowedRoles &&
    (!access.finalRole || !access.allowedRoles.includes(access.finalRole))
  ) {
    return NextResponse.rewrite(new URL('/404', request.url));
  }
  return null;
}

function forwardRefreshedTokens(
  request: NextRequest,
  refreshData: LoginResponse,
): NextResponse {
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

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public assets (public/ folder) are served without a session
  if (isStaticAssetPath(path)) {
    return NextResponse.next();
  }

  // Extract current auth state from cookies
  const { initialAccessToken, refreshToken, initialRole } =
    readSessionCookies(request);

  const isPublic = isPublicRoute(path);
  const allowedRoles = getAllowedRoles(path);

  // Logged-in users don't see auth pages
  if (initialAccessToken && isPublic) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Trigger token refresh when the access token is missing or expired
  if (!shouldRefresh(refreshToken, initialAccessToken)) {
    const enforced = enforceAccess(request, path, {
      isPublic,
      allowedRoles,
      sessionValid: true,
      finalAccessToken: initialAccessToken,
      finalRole: initialRole,
    });
    return enforced ?? NextResponse.next();
  }

  return refreshTokens(refreshToken).then((refreshData) => {
    if (!refreshData) {
      // A failed refresh means the session is no longer valid
      const enforced = enforceAccess(request, path, {
        isPublic,
        allowedRoles,
        sessionValid: false,
        finalAccessToken: undefined,
        finalRole: undefined,
      });
      return enforced ?? NextResponse.next();
    }

    const enforced = enforceAccess(request, path, {
      isPublic,
      allowedRoles,
      sessionValid: true,
      finalAccessToken: refreshData.access_token,
      finalRole: refreshData.role,
    });
    if (enforced) {
      return enforced;
    }

    return forwardRefreshedTokens(request, refreshData);
  });
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico).*)'],
};
