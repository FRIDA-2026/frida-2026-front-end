"use client"

import PasswordRecoveryForm from "@/components/pages/recovery/PasswordRecoveryForm";
import { useActionState } from "react";

export default function PasswordRecoveryPage() {
  const [state, formAction, isPending] = useActionState(() => {}, null);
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