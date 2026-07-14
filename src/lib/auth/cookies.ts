'use server';

import { LoginResponse } from '@/models/LoginResponse';
import { StoredCookies } from '@/models/auth/StoredCookies';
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

  const mapping: Record<string, string> = {
    [StoredCookies.access_token]: data.access_token,
    [StoredCookies.refresh_token]: data.refresh_token,
    [StoredCookies.role]: data.role,
  };

  configs.forEach(({ name, maxAge }) => {
    cookieStore.set(name, mapping[name], {
      ...baseOptions,
      maxAge,
    });
  });
}
