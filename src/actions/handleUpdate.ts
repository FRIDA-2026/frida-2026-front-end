"use server"

import { UpdateUserState } from "@/models/update/UpdateUserState";
import { updateUserSchema } from "@/schemas/updateUserSchema";
import { updateUserRequest } from "@/services/user/updateUserService";
import z from "zod";

export default async function handleUpdate(id: number, prevState: UpdateUserState | null, formData: FormData): Promise<UpdateUserState>{
  const rawData = Object.fromEntries(formData.entries());
  const validatedUpdateFields = updateUserSchema.safeParse(rawData);
  
  if (!validatedUpdateFields.success){
    return {
      type: "fail",
      error: "Invalid data. Verify highlighted fields",
      details: z.treeifyError(validatedUpdateFields.error).properties
    }
  }
  
  const {
    first_name,
    middle_name,
    last_name
  } = validatedUpdateFields.data;
  
  try {
    if (middle_name) {
      await updateUserRequest({ first_name, middle_name, last_name }, id)
    } else {
      await updateUserRequest({ first_name, last_name }, id)
    }
  } catch (e) {
    const error = e instanceof Error
      ? e.message
      : "Something went wrong"
    return (
      {
        type: "fail",
        error: error
      }
    )
  }
  
  return {
    type: "success",
  }
}