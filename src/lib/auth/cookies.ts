"use server"

import { LoginResponse } from "@/models/LoginResponse";
import { cookies } from "next/headers";
import { baseCookieOptions, getAuthCookieConfigs } from "./cookieConfig";

export async function setAuthCookies(data: LoginResponse) {
  const cookieStore = await cookies();
  const configs = getAuthCookieConfigs(data);

  configs.forEach(({ name, maxAge }) => {
    cookieStore.set(name, data[name as keyof LoginResponse] as string, {
      ...baseCookieOptions,
      maxAge,
    });
  });
}