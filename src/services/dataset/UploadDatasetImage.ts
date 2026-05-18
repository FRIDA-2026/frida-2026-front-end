"use server";

import { ApiServerError, apiServerFetch } from "@/lib/apiServerFetch";

export default async function UploadDatasetImage(datasetId: number, file: File) {
  const formData = new FormData();
  formData.append('image_file', file);
  
  try {
      return await apiServerFetch(`/api/v1/datasets/${datasetId}/image`, {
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
