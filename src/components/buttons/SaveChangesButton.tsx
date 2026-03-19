interface SignInButtonProps {
  isPending: boolean;
}

export default function SaveChangesButton({ isPending }: SignInButtonProps) {
  return (
    <button 
      type="submit"
      disabled={isPending}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:cursor-pointer
      ease-in-out duration-300 transition-all hover:scale-102 hover:shadow-xl active:scale-99"
    >
      {isPending ? "Saving..." : "Save Changes"}
    </button>
  )
}