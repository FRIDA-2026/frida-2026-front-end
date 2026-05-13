"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { createDatasetSchema } from "@/schemas/dataset/CreateDatasetSchema";
import z from "zod";

export async function createDatasetRequest( body: z.infer<typeof createDatasetSchema>) {
    // If there's an image file, keep using multipart/form-data.
      if (body.image_file) {
        const formData = new FormData();

        formData.append("title", body.title);
        formData.append("abstract", body.abstract);
        formData.append("description", body.description);
        formData.append("keywords", body.keywords.join(","));
        formData.append("owners", JSON.stringify(body.owners));
        formData.append("image_file", body.image_file);

        try {
          return await apiServerFetch("/api/v1/datasets/", {
            method: "POST",
            body: formData,
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
          });
        } catch (e: any) {
          if (e instanceof ApiServerError && e.kind === "auth") {
            throw new Error("Not logged in");
          }

          if (e instanceof ApiServerError && e.kind === "network") {
            throw new Error("Failed to connect to server. Try again later.");
          }

          throw new Error("Failed to create dataset. Try again later.");
        }
      }

      // No image: send JSON with arrays as requested by the example payload.
      const payload = {
        title: body.title,
        abstract: body.abstract,
        description: body.description,
        keywords: body.keywords,
        owners: body.owners,
      };

      try {
        return await apiServerFetch("/api/v1/datasets/", {
          method: "POST",
          body: JSON.stringify(payload),
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        });
      } catch (e: any) {
        if (e instanceof ApiServerError && e.kind === "auth") {
          throw new Error("Not logged in");
        }

        if (e instanceof ApiServerError && e.kind === "network") {
          throw new Error("Failed to connect to server. Try again later.");
        }

        throw new Error("Failed to create dataset. Try again later.");
      }

    }