"use server";

import { RegisterState } from "@/models/auth/RegisterState";
import { registerSchema } from "@/schemas/registerSchema";
import { z } from "zod";

export default async function handleRegister(prevState: RegisterState | null, formData: FormData): Promise<RegisterState>{
    const rawData = Object.fromEntries(formData.entries());
    const validatedRegisterFields = registerSchema.safeParse(rawData);

    if (!validatedRegisterFields.success){
        return {
            type: "fail",
            error: "Invalid data. Verify highlighted fields",
            details: z.treeifyError(validatedRegisterFields.error).properties
        }
    }

    const { 
        firstName, 
        middleName, 
        lastName, 
        email, 
        password, 
        confirmPassword, 
        securityQuestion, 
        securityAnswer
    } = validatedRegisterFields.data;

    return {
        type: "success"
    }

}