"use client"

import Button from "@/components/ui/buttons/button";
import FormBox from "@/components/ui/form/FormBox";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import handleSendRecoveryEmail from "@/actions/recovery/handleSendRecoveryEmail"
import { useActionState, useEffect } from "react";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";

export default function PasswordRecoveryForm() {
  // actionState and toast management
  const [state, formAction, isPending] = useActionState(
    handleSendRecoveryEmail, null
  );
  const toast = useToast();
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    
    if (state?.type === "success") {
      toast.success("E-mail sent!");
    }
  }, [state, toast,])
  //

  
  const description = `
    Enter the email associated with your account and we will
    send you instructions to reset your password.
  `
  return (
    <FormBox>
      <
        form
        action={formAction}
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col gap-2">
          <
            h1
            className="text-slate-900 font-bold text-2xl sm:text-3xl"
          >
            Password Recovery
          </h1>
          <p>{description}</p>
        </div>
  
        <
          FormInputField
          name="email"
          label="E-mail"
          placeholder="example@example.com"
  
          error={state?.type === "fail" && !!state?.details?.email}
          errorDetails={
            state?.type === "fail" && state?.details?.email
              ? state.details.email.errors[0]
              : undefined
          }
        />
  
        <
          Button
          disabled={isPending}
          label="Send E-mail"
        />
      </form>
    </FormBox>
  )
}