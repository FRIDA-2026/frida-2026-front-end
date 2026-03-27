"use client"

import handleRegister from "@/actions/handleRegister";
import { ChangeEvent, useActionState, useEffect, useState } from "react";
import { useToast } from "@/components/ui/toastNotification/Toast";
import CheckEmailPage from "./CheckEmailPage";
import RegisterForm from "./RegisterForm";

export default function SignUpPage() {
  const [state, formAction, isPending] = useActionState(handleRegister, null);
  
  const toast = useToast();
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
  }, [state, toast])
  
  const [email, setEmail] = useState<string>("");
  function handleEmailChange(event: ChangeEvent<HTMLInputElement>){
    setEmail(event.target.value);
  }
  
  if (state?.type === "success") {
    return <CheckEmailPage email={email} />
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