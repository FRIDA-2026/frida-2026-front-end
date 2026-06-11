interface UserCardProps {
  firstName: string,
  middleName?: string,
  lastName: string,
  email: string
}

export default function UserCard({ firstName, middleName, lastName, email }: UserCardProps) {
  return (
    <div className="flex flex-col sm:flex-row w-full animate-fade-up [animation-delay:200ms] gap-6 sm:gap-8 bg-white rounded-2xl shadow-xl border border-slate-200 p-5 sm:p-8 sm:px-10 items-center">
      
      <div className="flex items-center w-full sm:w-sm">
        <div className="relative w-full flex justify-center">
          <div className="absolute inset-0 opacity-[0.20] bg-[linear-gradient(#5EEAD4_1px,transparent_1px),linear-gradient(90deg,#5EEAD4_1px,transparent_1px)] bg-size-[32px_32px]" />
          <div className="bg-linear-to-r from-blue-700 to-blue-500 w-full h-24 sm:h-32 rounded-xl" />
          <div className="absolute -bottom-6 flex items-center justify-center">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full ring-4 hover:ring-blue-500 ease-in-out transition-all hover:scale-110 duration-250 ring-white overflow-hidden shadow-md bg-gray-400" />
          </div>
        </div>
      </div>
      
      <div className="flex flex-col gap-1 mt-6 sm:mt-0 items-center sm:items-start min-w-0 flex-1">
        <p className="text-slate-900 font-bold text-2xl sm:text-3xl text-center sm:text-left wrap-break-word w-full">
          {firstName} {middleName && middleName} {lastName}
        </p>
        <p className="text-slate-600 text-base sm:text-lg wrap-break-word w-full">{email}</p>
      </div>
      
      <div className="sm:ml-auto bg-blue-200 px-3 py-2 rounded-lg">
        <p className="text-blue-700">Preview</p>
      </div>
    </div>
  )
}