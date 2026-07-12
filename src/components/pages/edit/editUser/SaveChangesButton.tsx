interface SaveChangesButtonProps{
  isPending: boolean;
  disabled: boolean
}

export default function SaveChangesButton({ isPending, disabled }: SaveChangesButtonProps) {
  const enabledClassName = "w-full bg-[#005FC9] hover:bg-[#004EB5] text-white font-bold py-3 px-4 rounded-lg shadow-md hover:cursor-pointer ease-in-out duration-300 transition-all hover:scale-102 hover:shadow-xl active:scale-99"
  const disabledClassName = "w-full bg-muted text-muted-foreground font-bold py-3 px-4 rounded-lg ease-in-out duration-300 transition-all"
  
  return (
    <button 
      type="submit"
      disabled={isPending || disabled}
      className={
        (isPending || disabled)
          ? disabledClassName
          : enabledClassName
      }
    >
      {isPending ? "Saving..." : "Save Changes"}
    </button>
  )
}