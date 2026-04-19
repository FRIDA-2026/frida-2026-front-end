"use server";

import { AuthState } from "@/models/states/AuthState";
import { createDatasetSchema } from "@/schemas/dataset/CreateDatasetSchema";
import { createDatasetRequest } from "@/services/dataset/CreateDatasetService";
import { z } from "zod";

export default async function handleCreateDataset(prevState: AuthState | null, formData: FormData): Promise<AuthState>{
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = createDatasetSchema.safeParse(rawData);
    console.log(rawData.image_file)
    if (!validatedFields.success) {
        return {
            type: "fail",
            error: "Invalid data. Verify highlighted fields.",
            details: z.treeifyError(validatedFields.error).properties
        }
    }

    const { title, abstract, description, keywords, owners, image_file} = validatedFields.data;
    console.log(image_file);

    try {
        const data = await createDatasetRequest({title, abstract, description, keywords, owners, image_file});
    } catch (e) {
        const error = e instanceof Error
        ? e.message
        : "Something went wrong."
        return {
        type: "fail",
        error: error,
        };
    }

    return {
        type: "success",
    }
}