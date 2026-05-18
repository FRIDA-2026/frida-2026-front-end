"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { createDatasetSchema } from "@/schemas/dataset/CreateDatasetSchema";
import z from "zod";
import UploadDatasetImage from "./UploadDatasetImage";
import { GetDatasetResponse } from "@/models/dataset/GetDatasetResponse";

export async function createDatasetRequest(body: z.infer<typeof createDatasetSchema>) {
  try {
      const response: GetDatasetResponse = await apiServerFetch("/api/v1/datasets/", {
        method: "POST",
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });

      if (body.image_file) {
        const datasetId = response.id;
        return await UploadDatasetImage(datasetId, body.image_file)
      } else {
        return response
      }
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