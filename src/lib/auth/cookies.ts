"use server"

import { LoginResponse } from "@/models/LoginResponse";
import { StoredCookies } from "@/models/auth/StoredCookies";
import { cookies, headers } from "next/headers";

export async function setAuthCookies(data: LoginResponse) {
  const cookieStore = await cookies();
  const headersList = await headers();
  const proto = headersList.get("x-forwarded-proto") ?? "http";

  const baseOptions = {
    httpOnly: true,
    secure: proto === "https",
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