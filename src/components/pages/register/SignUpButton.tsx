'use client';

import { useRouter } from 'next/navigation';

interface SignUpButtonProps {
  isPending: boolean;
}

export default function SignUpButton({ isPending }: SignUpButtonProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col text-center">
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer
        ease-in-out duration-300"
      >
        {isPending ? 'Creating account...' : 'Create account'}
      </button>

      <div>
        <p className="mt-5 text-muted-foreground">
          Already have an account?{' '}
          <a
            onClick={() => router.push('/login')}
            className="text-brand hover:cursor-pointer hover:underline font-semibold"
          >
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
