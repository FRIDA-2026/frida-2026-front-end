"use server";

import { AuthState } from "@/models/states/AuthState";
import { createDatasetSchema } from "@/schemas/dataset/CreateDatasetSchema";
import { z } from "zod";

export default async function handleCreateDataset(prevState: AuthState | null, formData: FormData): Promise<AuthState>{
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = createDatasetSchema.safeParse(rawData);

    console.log(rawData)
    if (!validatedFields.success) {
        return {
            type: "fail",
            error: "Invalid data. Verify highlighted fields.",
            details: z.treeifyError(validatedFields.error).properties
        }
    }
}