import { NextResponse } from 'next/server';
import { StoredCookies } from '@/models/auth/StoredCookies';

export function GET(request: Request) {
  const response = NextResponse.redirect(new URL('/login', request.url));

  response.cookies.delete(StoredCookies.access_token);
  response.cookies.delete(StoredCookies.refresh_token);
  response.cookies.delete(StoredCookies.role);

  return response;
}
