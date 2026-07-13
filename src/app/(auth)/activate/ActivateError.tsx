'use client';

import handleResendVerificationEmail from '@/actions/auth/handleResendVerificationEmail';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import Image from 'next/image';
import { ChangeEvent, useActionState, useEffect, useState } from 'react';
import ActivateResendSuccess from './ActivateResendSuccess';

export default function ActivateError() {
  const toast = useToast();
  const [email, setEmail] = useState<string>('');

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
  }

  const handleResendVerificationEmailWithEmail =
    handleResendVerificationEmail.bind(null, email);

  const [resendState, resendAction, isPending] = useActionState(
    handleResendVerificationEmailWithEmail,
    null,
  );

  useEffect(() => {
    if (resendState?.type === 'fail' && resendState?.error) {
      toast.error(resendState.error);
    }

    if (resendState?.type === 'success') {
      toast.success('Activation email resent!');
    }
  }, [resendState, toast]);

  if (resendState?.type === 'success') {
    return <ActivateResendSuccess />;
  }

  return (
    <div className="animate-fade-up flex flex-col max-w-3xl items-center [animation-delay:200ms] bg-card rounded-2xl shadow-xl border border-border p-6 sm:p-20 gap-5 min-w-96 min-h-96">
      <Image
        className="animate-fade-up [animation-delay:250ms]"
        src={'/misc/error-16-svgrepo-com.svg'}
        alt="Error Icon"
        width={172}
        height={172}
      />

      <p className="text-foreground font-bold text-4xl animate-fade-up [animation-delay:300ms]">
        Activation Failed
      </p>

      <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms]">
        <p className="text-foreground text-2xl">
          The activation link you clicked is invalid or has expired.
        </p>
        <p className="text-foreground text-2xl">
          Enter your institutional email below to receive a new link.
        </p>

        <form
          action={resendAction}
          className="w-full max-w-md mt-6 space-y-6"
          noValidate
        >
          <div className="text-left">
            <FormInputField
              name="email"
              label=""
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@institution.edu"
              value={email}
              onChange={handleEmailChange}
              required
              error={resendState?.type === 'fail'}
            />
          </div>

          <div className="flex flex-col text-center">
            <button
              type="submit"
              disabled={isPending || !email}
              className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed ease-in-out duration-300 text-xl"
            >
              {isPending ? 'Resending email...' : 'Resend activation link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
