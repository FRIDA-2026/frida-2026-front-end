"use server";

import { RegisterState } from "@/models/auth/RegisterState";
import { registerSchema } from "@/schemas/registerSchema";
import { registerRequest } from "@/services/auth/registerService";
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
        first_name, 
        middle_name, 
        last_name, 
        email, 
        password, 
        password_confirmation, 
        security_question, 
        security_answer
    } = validatedRegisterFields.data;

    try {
        await registerRequest({
            first_name, 
            middle_name, 
            last_name, 
            email, 
            password, 
            password_confirmation, 
            security_question, 
            security_answer
        })

    } catch (e) {
        const error = e instanceof Error
            ? e.message
            : "Something went wrong"
        return {
            type: "fail",
            error: error
        };
    }

    return {
        type: "success"
    }

}