'use server';

import { clearAuthCookies } from '@/lib/auth/clearSession';
import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { logoutRequest } from '@/services/auth/logoutService';
import { redirect } from 'next/navigation';

export async function handleLogout() {
  const refreshToken = await getCookie(StoredCookies.refresh_token);

  try {
    if (refreshToken) {
      await logoutRequest(refreshToken);
    }
  } catch {
    // Revoked or invalid refresh token must not block clearing the local session
  }

  await clearAuthCookies();
  redirect('/login');
}
