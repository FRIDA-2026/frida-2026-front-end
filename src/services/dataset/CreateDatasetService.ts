"use server";

import { getAccessToken } from "@/lib/auth/getToken";
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";


export async function createDatasetRequest( body: z.infer<typeof createDatasetSchema>) {
    const formData = new FormData();

    formData.append("title", body.title);
    formData.append("abstract", body.abstract);
    formData.append("description", body.description);
    formData.append("keywords", body.keywords);   
    formData.append("owners", JSON.stringify(body.owners));       
    if (body.image_file) {
    formData.append("image_file", body.image_file);
    }

    console.log(formData)

    try {
        const token = await getAccessToken();

        const res = await fetch(`${process.env.BACKEND_URL}/api/v1/datasets/`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
        body: formData,
        });
    } catch (e) {
        if (e instanceof ApiServerError) {
            if (e.kind === "network") {
            throw new Error("Failed to connect to server. Try again later.");
            } 
        if (e.kind === "http" && e.status === 401) {
            throw new Error("Unauthorized.");
        }
        } else {
            throw new Error("Something went wrong. Try again later.");
        }
    }
}