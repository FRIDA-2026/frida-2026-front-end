"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { createDatasetSchema } from "@/schemas/dataset/CreateDatasetSchema";
import z from "zod";

export async function createDatasetRequest( body: z.infer<typeof createDatasetSchema>) {
    const formData = new FormData();

    formData.append("title", body.title);
    formData.append("abstract", body.abstract);
    formData.append("description", body.description);
    formData.append("keywords", body.keywords.join(","));   
    formData.append("owners", JSON.stringify(body.owners));       
    if (body.image_file) {
    formData.append("image_file", body.image_file);
    }

    try {
      return await apiServerFetch("/api/v1/datasets/", {
        method: "POST",
        body: formData,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
    } catch (e) {
      if (e instanceof ApiServerError && e.kind === "auth") {
        throw new Error("Not logged in");
      }
  
      if (e instanceof ApiServerError && e.kind === "network") {
        throw new Error("Failed to connect to server. Try again later.");
      }
  
      throw new Error("Failed to create dataset. Try again later.");
    }
  }