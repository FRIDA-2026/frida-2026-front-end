'use client';

import Image from 'next/image';

export default function ActivateSuccess() {
  return (
    <div className="animate-fade-up flex flex-col max-w-3xl items-center [animation-delay:200ms] bg-white rounded-2xl shadow-xl border border-slate-200 p-20 gap-5 min-w-96 min-h-96">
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
    </div>
  );
}
