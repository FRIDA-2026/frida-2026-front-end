interface SignUpButtonProps{
  isPending: boolean;
}

export default function SignUpButton({ isPending }: SignUpButtonProps) {
  return (
    <div className="flex flex-col text-center">
        <button 
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer
        ease-in-out duration-300"
        >
        {isPending ? "Creating account..." : "Create account"}
        </button>

        <div>
            <p className="mt-5 text-slate-900">Already have an account? <a className="text-blue-600 hover:cursor-pointer">Sign in</a></p>
        </div>
    
    </div>
  )
}