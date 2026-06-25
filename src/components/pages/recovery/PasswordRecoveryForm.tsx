import Button from "@/components/ui/buttons/button";
import FormBox from "@/components/ui/form/FormBox";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import { AuthState } from "@/models/states/AuthState";

interface PasswordRecoveryFormProps {
  state: AuthState | null;
  formAction: (payload: FormData) => void;
  isPending: boolean;
}

export default function PasswordRecoveryForm(
  { state, formAction, isPending } : PasswordRecoveryFormProps
) {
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