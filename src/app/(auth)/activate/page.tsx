'use client';

import { handleActivate } from '@/actions/auth/handleActivate';
import handleResendVerificationEmail from '@/actions/auth/handleResendVerificationEmail';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { useToast } from '@/components/ui/toastNotification/Toast';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChangeEvent,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';

export default function ActivatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const token = searchParams.get('token');

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error',
  );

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

  const hasAttempted = useRef(false);

  useEffect(() => {
    if (hasAttempted.current) return;
    hasAttempted.current = true;

    if (!token) return;

    const activateAccount = async () => {
      const state = await handleActivate(token);

      if (state.type === 'success') {
        setStatus('success');
        setTimeout(() => {
          router.push('/login');
        }, 5000);
      } else {
        setStatus('error');
      }
    };

    activateAccount();
  }, [token, router, toast]);

  useEffect(() => {
    if (resendState?.type === 'fail' && resendState?.error) {
      toast.error(resendState.error);
    }

    if (resendState?.type === 'success') {
      toast.success('Activation email resent!');
    }
  }, [resendState, toast]);

  return (
    <main className="min-h-screen -mt-22 flex items-center justify-center bg-slate-50 p-4">
      {status === 'loading' && (
        <div className="flex justify-center items-center py-20">
          <div className="w-20 h-20 border-8 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      )}

      {status !== 'loading' && (
        <div className="animate-fade-up flex flex-col max-w-3xl items-center [animation-delay:200ms] bg-white rounded-2xl shadow-xl border border-slate-200 p-20 gap-5 min-w-96 min-h-96">
          {status === 'success' && (
            <>
              <Image
                className="animate-fade-up [animation-delay:250ms]"
                src={'/misc/success-svgrepo-com.svg'}
                alt="Success Icon"
                width={172}
                height={172}
              />

              <p className="text-slate-900 font-bold text-4xl animate-fade-up [animation-delay:300ms]">
                Account Activated
              </p>

              <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms]">
                <p className="text-slate-900 text-2xl">
                  Your account has been successfully activated.
                </p>
                <p className="text-slate-500 text-2xl">
                  Redirecting you to the login page...
                </p>
              </div>
            </>
          )}

          {status === 'error' && resendState?.type !== 'success' && (
            <>
              <Image
                className="animate-fade-up [animation-delay:250ms]"
                src={'/misc/error-16-svgrepo-com.svg'}
                alt="Email Icon"
                width={172}
                height={172}
              />

              <p className="text-slate-900 font-bold text-4xl  animate-fade-up [animation-delay:300ms]">
                Activation Failed
              </p>

              <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms] ">
                <p className="text-slate-900 text-2xl">
                  The activation link you clicked is invalid or has expired.
                </p>
                <p className="text-slate-900 text-2xl">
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
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed ease-in-out duration-300 text-xl"
                    >
                      {isPending
                        ? 'Resending email...'
                        : 'Resend activation link'}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {status === 'error' && resendState?.type === 'success' && (
            <>
              <Image
                className="animate-fade-up [animation-delay:250ms]"
                src={'/pages/checkEmail/email-svgrepo-com.svg'}
                alt="Email Icon"
                width={172}
                height={172}
              />
              <p className="text-slate-900 font-bold text-4xl animate-fade-up [animation-delay:300ms] text-center">
                Check Your Inbox
              </p>

              <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms]">
                <form action={resendAction}>
                  <p className="text-slate-900 text-2xl">
                    A new activation link has been sent to your email.
                  </p>
                  <p className="text-slate-900 text-2xl mt-4">
                    If you do not see it, check your spam folder.
                  </p>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </main>
  );
}
