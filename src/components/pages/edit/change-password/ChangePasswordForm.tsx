"use client"

import FormInputField from "@/components/ui/inputFields/FormInputField";
import { ChangeEvent, useActionState, useEffect, useState } from "react";
import Button from "@/components/ui/buttons/button";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";
import handleChangePassword from "@/actions/auth/handleChangePassword";
import PassReqCheckers from "@/components/ui/auth/PassReqCheckers";
import { handleLogout } from "@/actions/auth/handleLogout";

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
      handleLogout();
    }
  }, [state, toast])
  
  return (
    <form className="flex flex-col gap-9" action={formAction}>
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
      
      <div className="flex flex-col gap-7">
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
        
        <PassReqCheckers
          characterReq = {characterReq}
          numberReq = {numberReq}
          upperCaseReq = {upperCaseReq}
          lowerCaseReq = {lowerCaseReq}
          specialCharReq = {specialCharReq}
        />
        
      </div>
  
      <Button
        label="Change Password"
        disabled={isPending}
      />
    </form>
  )
}