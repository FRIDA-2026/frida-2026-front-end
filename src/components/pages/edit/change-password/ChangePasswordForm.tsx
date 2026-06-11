"use client"

import FormInputField from "@/components/ui/inputFields/FormInputField";
import { ChangeEvent, useActionState, useEffect, useState } from "react";
import RequirementCircle from "../../register/RequirementCircle";
import Button from "@/components/ui/buttons/button";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";
import handleChangePassword from "@/actions/auth/handleChangePassword";

export default function ChangePasswordForm() {

  const [state, formAction, isPending] = useActionState(handleChangePassword, null);
  const toast = useToast();
  
  const [passwordField, setPasswordField] = useState<string>("");

  const [characterReq, setCharacterReq] = useState<boolean>(false);
  const [upperCaseReq, setUpperCaseReq] = useState<boolean>(false);
  const [lowerCaseReq, setLowerCaseReq] = useState<boolean>(false);
  const [specialCharReq, setSpecialCharReq] = useState<boolean>(false);
  const [numberReq, setNumberReq] = useState<boolean>(false);
  
  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
  
    setCharacterReq(value.length >= 8);
    setUpperCaseReq(/[A-Z]/.test(value));
    setLowerCaseReq(/[a-z]/.test(value));
    setSpecialCharReq(/[!@#$%^&*]/.test(value));
    setNumberReq(/[0-9]/.test(value));
  
    setPasswordField(value);
  }
  
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    if (state?.type === "success") {
      toast.success("Successfully updated user password.");
    }
  }, [state, toast])
  
  return (
    <form className="flex flex-col gap-7" action={formAction}>
      <FormInputField
        name="old_password"
        label="Old Password"
        isSecret
        required
        error={state?.type === "fail" && !!state?.details?.old_password}
        errorDetails={
          state?.type === "fail" && state?.details?.old_password
          ? state.details.old_password.errors[0]
          : undefined
        }
      />
      
      <div className="flex gap-7">
        <FormInputField
          name="new_password"
          label="New Password"
          isSecret
          required
          onChange={handlePasswordChange}
          value={passwordField}
          error={state?.type === "fail" && !!state?.details?.new_password}
          errorDetails={
            state?.type === "fail" && state?.details?.new_password
            ? state.details.new_password.errors[0]
            : undefined
          }
        />
  
        <FormInputField
          name="new_password_confirmation"
          label="Confirm New Password"
          isSecret
          error={state?.type === "fail" && !!state?.details?.new_password_confirmation}
          errorDetails={
            state?.type === "fail" && state?.details?.new_password_confirmation
            ? state.details.new_password_confirmation.errors[0]
            : undefined
          }
        />
      </div>
  
      <div className="flex flex-col gap-3">
        <p className="text-slate-600">Password must contain at least:</p>
  
        <div className="grid grid-cols-2 grid-rows-3 gap-1 [&>*:nth-child(even)]:ml-3">
          <RequirementCircle label="8 characters" check={characterReq} />
          <RequirementCircle label="One number" check={numberReq} />
          <RequirementCircle
            label="One upper case letter"
            check={upperCaseReq}
          />
          <RequirementCircle
            label="One lower case letter"
            check={lowerCaseReq}
          />
          <RequirementCircle
            label="One special character (@, !, #, $, %, ^, &, *)"
            check={specialCharReq}
          />
        </div>
      </div>

      <Button
        label="Change Password"
        disabled={isPending}
      />
    </form>
  )
}