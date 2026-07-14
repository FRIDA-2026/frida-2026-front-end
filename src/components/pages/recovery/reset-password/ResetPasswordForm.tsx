'use client';

import handleResetPassword from '@/actions/recovery/handleResetPassword';
import PassReqCheckers from '@/components/ui/auth/PassReqCheckers';
import Button from '@/components/ui/buttons/button';
import FormBox from '@/components/ui/form/FormBox';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { useActionToast } from '@/hooks/useActionToast';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChangeEvent, useActionState } from 'react';

export default function ResetPasswordForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    handleResetPassword,
    null,
  );
  useActionToast(
    state,
    () => {
      router.push('/login');
    },
    'Password updated!',
  );

  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const {
    passwordField,
    characterReq,
    upperCaseReq,
    lowerCaseReq,
    specialCharReq,
    numberReq,
    handlePasswordChange: onPasswordChange,
  } = usePasswordStrength();

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    onPasswordChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="text-left mr-auto flex flex-col gap-3">
        <p className="text-foreground font-bold text-2xl sm:text-3xl">
          Reset Password
        </p>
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
                error={state?.type === 'fail' && !!state?.details?.new_password}
                errorDetails={
                  state?.type === 'fail' && state?.details?.new_password
                    ? state.details.new_password.errors[0]
                    : undefined
                }
              />

              <FormInputField
                name="new_password_confirmation"
                label="Confirm New Password"
                isSecret
                error={
                  state?.type === 'fail' &&
                  !!state?.details?.new_password_confirmation
                }
                errorDetails={
                  state?.type === 'fail' &&
                  state?.details?.new_password_confirmation
                    ? state.details.new_password_confirmation.errors[0]
                    : undefined
                }
              />
            </div>

            <PassReqCheckers
              characterReq={characterReq}
              numberReq={numberReq}
              upperCaseReq={upperCaseReq}
              lowerCaseReq={lowerCaseReq}
              specialCharReq={specialCharReq}
            />
          </div>

          <input type="hidden" name="token" value={token ?? ''} />

          <Button label="Reset Password" disabled={isPending} />
        </form>
      </FormBox>
    </div>
  );
}
