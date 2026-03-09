interface SignInButtonProps {
  isPending: boolean;
}

export default function SignInButton({ isPending }: SignInButtonProps) {
  return (
    <button 
      type="submit"
      disabled={isPending}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer
      ease-in-out duration-300"
    >
      {isPending ? "Signing in..." : "Sign in"}
    </button>
  )
}