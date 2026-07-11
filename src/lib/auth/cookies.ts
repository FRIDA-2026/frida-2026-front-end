"use server"

import { LoginResponse } from "@/models/LoginResponse";
import { StoredCookies } from "@/models/auth/StoredCookies";
import { cookies, headers } from "next/headers";

// ponytail: secure cookies in production only when behind HTTPS
async function isHttps(): Promise<boolean> {
  try {
    const h = await headers();
    return h.get("x-forwarded-proto") === "https";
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
    sameSite: "lax" as const,
    path: "/"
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
