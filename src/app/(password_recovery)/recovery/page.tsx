"use client"

import PasswordRecoveryForm from "@/components/pages/recovery/PasswordRecoveryForm";
import handleSendRecoveryEmail from "@/actions/recovery/handleSendRecoveryEmail"
import { useActionState, useEffect } from "react";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";

export default function PasswordRecoveryPage() {
  const [state, formAction, isPending] = useActionState(handleSendRecoveryEmail, null);

  const toast = useToast();
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    
    if (state?.type === "success") {
      toast.success("E-mail sent!");
    }
  }, [state, toast])
  
  return (
    <>
      <PasswordRecoveryForm
        isPending={isPending}
        state={state}
        formAction={formAction}
      />
    </>
  )
}