import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import LogoutButton from './LogoutButton';

export default function AuthArea() {
  const { user, isLoading, isAuthenticated, } = useAuth();
  const router = useRouter();

    if (isLoading) {
      return (
        <div className="flex gap-4 items-center">
          <div className="h-10 w-24 bg-neutral-200 rounded-lg animate-pulse" />
        </div>
      )
    }

  if (isAuthenticated) {
    return (
      <>
        <p className="font-semibold text-neutral-900">
          Welcome back{user ? `, ${user.first_name}` : ''}
          {!user && (
            <span className="inline-block w-16 h-4 bg-neutral-200 rounded-sm animate-pulse align-middle ml-1" />
          )}
        </p>
        <LogoutButton />
      </>
    );
  }

    return (
      <>
        <button
          className="text-neutral-900 font-semibold text-base cursor-pointer
            hover:bg-neutral-200 px-5 py-3 transition-all duration-300 rounded-xl"
          onClick={() => router.push("/login")}
        >
          Login
        </button>
        <button
          className="bg-neutral-900 text-base font-semibold px-5 py-3 rounded-lg text-white
            transition-all ease-in-out cursor-pointer duration-300 hover:bg-neutral-950 hover:scale-105 active:scale-95"
          onClick={() => router.push("/register")}
        >
          Sign Up
        </button>
      </>
    )
}
