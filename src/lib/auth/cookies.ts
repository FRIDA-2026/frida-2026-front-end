"use server"

import { LoginResponse } from "@/models/LoginResponse";
import { cookies } from "next/headers";

export async function setAuthCookies(data: LoginResponse){
  const cookieStore = await cookies();
  const baseOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/"
  }
  
  cookieStore.set("access_token", data.access_token, {
    ...baseOptions,
    // maxAge: 20
    maxAge: data.access_token_expires_in
  })
  
  cookieStore.set("refresh_token", data.refresh_token, {
    ...baseOptions,
    maxAge: data.refresh_token_expires_in
  })
  
  cookieStore.set("role", data.role, {
    ...baseOptions,
    maxAge: data.access_token_expires_in
  });
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
  cookieStore.delete("role");
}