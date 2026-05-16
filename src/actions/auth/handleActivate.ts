"use server";

import { activateRequest } from "@/services/auth/activateService";

export type ActivateState = {
    type: "success" | "fail";
    error?: string;
};

export async function handleActivate(token: string): Promise<ActivateState> {
    if (!token) {
        return {
            type: "fail",
            error: "No token provided."
        };
    }

    try {
        await activateRequest(token);
        return {
            type: "success",
        };
    } catch (e) {
        const error = e instanceof Error ? e.message : "Something went wrong.";
        return {
            type: "fail",
            error: error,
        };
    }
}