"use client"

import FormInputField from "@/components/ui/inputFields/FormInputField";
import { ChangeEvent, useActionState, useEffect, useState } from "react";
import Button from "@/components/ui/buttons/button";
import PassReqCheckers from "@/components/ui/auth/PassReqCheckers";
import FormBox from "@/components/ui/form/FormBox";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";
import handleResetPassword from "@/actions/recovery/handleResetPassword";
import { useRouter, useSearchParams } from "next/navigation";

export default function ResetPasswordForm() {
  const router = useRouter()
  // form and toast management
  const [state, formAction, isPending] = useActionState(handleResetPassword, null)
  const toast = useToast();
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    
    if (state?.type === "success") {
      toast.success("Password updated!");
      router.push("/login")
    }
  }, [state, toast, router])
  // 

  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  console.log(token)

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
  
  return (
    <div className="flex flex-col gap-8">
      <div className="text-left mr-auto flex flex-col gap-3">
        <p className="text-slate-900 font-bold text-2xl sm:text-3xl">Reset Password</p>
      </div>

      <FormBox>
        <form className="flex flex-col gap-9" action={formAction}>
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

          <input
            hidden
            readOnly
            name="token"
            value={
              token
                ? token
                : ""
            }
          />
      
          <Button
            label="Reset Password"
            disabled={isPending}
          />
        </form>
      </FormBox>
    </div>

        
  )
}