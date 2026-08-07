'use server';

import { LoginResponse } from '@/models/LoginResponse';
import { StoredCookies } from '@/models/auth/StoredCookies';
import type { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
// ponytail: secure cookies in production only when behind HTTPS
async function isHttps(): Promise<boolean> {
  try {
    const h = await headers();
    return h.get('x-forwarded-proto') === 'https';
  } catch {
    return false;
  }
}

export async function setAuthCookies(data: LoginResponse) {
  const cookieStore = await cookies();
  const secure = await isHttps();

  const baseOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
  };

  const configs = [
    {
      name: StoredCookies.access_token,
      maxAge: data.access_token_expires_in,
    },
    {
      name: StoredCookies.refresh_token,
      maxAge: data.refresh_token_expires_in,
    },
    {
      name: StoredCookies.role,
      maxAge: data.refresh_token_expires_in,
    },
  ];

  configs.forEach(({ name, maxAge }) => {
    cookieStore.set(name, data[name as keyof LoginResponse] as string, {
      ...baseOptions,
      maxAge,
    });
  });
}

// Response variant for route handlers: next/headers cookies() is read-only
// there, so the cookies are set on the NextResponse instead.
export async function setAuthCookiesOnResponse(
  response: NextResponse,
  data: LoginResponse,
): Promise<NextResponse> {
  const secure = await isHttps();
  const baseOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
  };

  response.cookies.set(StoredCookies.access_token, data.access_token, {
    ...baseOptions,
    maxAge: data.access_token_expires_in,
  });
  response.cookies.set(StoredCookies.refresh_token, data.refresh_token, {
    ...baseOptions,
    maxAge: data.refresh_token_expires_in,
  });
  response.cookies.set(StoredCookies.role, data.role, {
    ...baseOptions,
    maxAge: data.refresh_token_expires_in,
  });

  return response;
}
