import Image from 'next/image';

interface CheckEmailPageProps {
  resendAction: (payload: FormData) => void;
}

export default function CheckEmailPage({ resendAction }: CheckEmailPageProps) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-muted p-4">
      <div className="animate-fade-up flex flex-col max-w-3xl items-center [animation-delay:200ms] bg-card rounded-2xl shadow-xl border border-border p-20 gap-5">
        <Image
          className="animate-fade-up [animation-delay:250ms]"
          src={'/pages/checkEmail/email-svgrepo-com.svg'}
          alt="Email Icon"
          width={172}
          height={172}
        />
        <p className="text-foreground font-bold text-4xl animate-fade-up [animation-delay:300ms]">
          Check your Inbox
        </p>

        <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms]">
          <form action={resendAction}>
            <p className="text-foreground text-2xl">
              We’ve sent you an email containing further instructions on how to
              activate your account.
            </p>
            <p className="text-foreground text-2xl">
              If you do not see it, check your spam folder.
            </p>
            <button
              type="submit"
              className="cursor-pointer text-brand text-2xl hover:underline"
            >
              {' '}
              click here{' '}
            </button>
            <p className="text-foreground text-2xl">to resend the email.</p>
          </form>
        </div>
      </div>
    </main>
  );
}
