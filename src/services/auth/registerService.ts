import { registerSchema } from "@/schemas/registerSchema";
import { z } from "zod";

const BACKEND_URL = process.env.BACKEND_URL;

export async function registerRequest(fields: z.infer<typeof registerSchema>){
    if (!BACKEND_URL) {
        throw new Error("BACKEND_URL environment variable was not set.")
    }

    console.log(JSON.stringify(fields))

    const response = await fetch(`${BACKEND_URL}/api/v1/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
    })

    const data = await response.json();
    if (!response.ok) {
        console.log(response)
        throw new Error("Failed to create new account. Try again later");
    }

    return data
}