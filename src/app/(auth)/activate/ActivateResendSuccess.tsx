'use client';

import Image from 'next/image';

export default function ActivateResendSuccess() {
  return (
    <div className="animate-fade-up flex flex-col max-w-3xl items-center [animation-delay:200ms] bg-card rounded-2xl shadow-xl border border-border p-6 sm:p-20 gap-5 sm:min-w-96 min-h-96">
      <Image
        className="animate-fade-up [animation-delay:250ms]"
        src={'/pages/checkEmail/email-svgrepo-com.svg'}
        alt="Email Icon"
        width={172}
        height={172}
      />

      <p className="text-foreground font-bold text-4xl animate-fade-up [animation-delay:300ms] text-center">
        Check Your Inbox
      </p>

      <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms]">
        <p className="text-foreground text-2xl">
          A new activation link has been sent to your email.
        </p>
        <p className="text-foreground text-2xl mt-4">
          If you do not see it, check your spam folder.
        </p>
      </div>
    </div>
  );
}
