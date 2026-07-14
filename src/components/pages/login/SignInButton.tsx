'use client';

import { useRouter } from 'next/navigation';

interface SignInButtonProps {
  isPending: boolean;
}

export default function SignInButton({ isPending }: SignInButtonProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col text-center">
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer
        ease-in-out duration-300"
      >
        {isPending ? 'Signing in...' : 'Sign in'}
      </button>

      <div>
        <p className="mt-5 text-muted-foreground">
          Don&apos;t have an account?{' '}
          <a
            onClick={() => router.push('/register')}
            className="text-brand hover:cursor-pointer hover:underline font-semibold"
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
