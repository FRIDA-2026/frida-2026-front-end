import "server-only"

import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth/getToken";

export async function GET() {
    const accessToken = await getAccessToken();
    if (!accessToken) {
        return NextResponse.json(null, {status: 401})
    }

    try {
        const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/me`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
            },
            signal: AbortSignal.timeout(8000),});

            if (!res.ok){
                return NextResponse.json(null, {status: res.status})
            }
            const data = await res.json();
            const safeUser = {
              id: data.id,
              first_name: data.first_name,
              email: data.email,
              role: data.role
            }
            return NextResponse.json(safeUser);
        } catch {
            return NextResponse.json(null, {status: 500})
        };
    }
