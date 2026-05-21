"use server";

import { AuthState } from "@/models/states/AuthState";
import { createDatasetSchema } from "@/schemas/dataset/CreateDatasetSchema";
import { createDatasetRequest } from "@/services/dataset/CreateDatasetService";
import { z } from "zod";

export default async function handleCreateDataset(prevState: AuthState | null, formData: FormData): Promise<AuthState> {
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = createDatasetSchema.safeParse(rawData);
    if (!validatedFields.success) {
        return {
            type: "fail",
            error: "Invalid data. Verify highlighted fields.",
            details: z.treeifyError(validatedFields.error).properties
        }
    }
  
    const { title, abstract, description, keywords, image_file } = validatedFields.data;
    let { owners } = validatedFields.data;
  
    owners = owners.map(({ orcid_id, ...rest }) => {
      if (!orcid_id) return rest;
      return { orcid_id, ...rest }
    })
  
        let createdDataset: { id?: number | string };

        try {
                createdDataset = await createDatasetRequest({title, abstract, description, keywords, owners, image_file}) as { id?: number | string };
    } catch (e) {
        const error = e instanceof Error
        ? e.message
        : "Something went wrong."
        return {
        type: "fail",
        error: error,
        };
    }

        if (createdDataset?.id === undefined || createdDataset?.id === null) {
            return {
                type: "fail",
                error: "Dataset created but no id was returned.",
            };
        }

    return {
        type: "success",
        datasetId: String(createdDataset.id),
    }
}