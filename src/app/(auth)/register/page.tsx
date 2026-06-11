"use client"

import handleRegister from "@/actions/auth/handleRegister";
import { ChangeEvent, useActionState, useEffect, useState } from "react";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";
import CheckEmailPage from "./CheckEmailPage";
import RegisterForm from "./RegisterForm";
import handleResendVerificationEmail from "@/actions/auth/handleResendVerificationEmail";

export default function SignUpPage() {
  const [email, setEmail] = useState<string>("");
  function handleEmailChange(event: ChangeEvent<HTMLInputElement>){
    setEmail(event.target.value);
  }
  
  const handleResendVerificationEmailWithEmail = handleResendVerificationEmail.bind(null, email);
  const [resendState, resendAction] = useActionState(handleResendVerificationEmailWithEmail, null);
  const [state, formAction, isPending] = useActionState(handleRegister, null);
  
  const toast = useToast();
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    
    if (resendState?.type === "fail" && resendState?.error) {
      toast.error(resendState.error);
    }
    
    if (resendState?.type === "success") {
      toast.success("Email resent");
    }
  }, [state, resendState, toast])
  
  
  if (state?.type === "success") {
    return <CheckEmailPage resendAction={resendAction} />
  }
  
  return (
    <RegisterForm 
      formAction={formAction}
      isPending={isPending}
      state={state}
      email={email}
      handleEmailChange={handleEmailChange}
    />
  )
}