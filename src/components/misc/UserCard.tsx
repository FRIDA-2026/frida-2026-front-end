interface UserCardProps {
  firstName: string,
  middleName?: string,
  lastName: string,
  email: string
}

export default function UserCard({ firstName, middleName, lastName, email }: UserCardProps) {
  return (
    <div className="flex flex-col items-center w-2xl">
      <div className="relative w-full flex justify-center">
        <div className="bg-blue-600 w-full h-40 rounded-xl" />
          <div className="absolute -bottom-12 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full ring-4 hover:ring-blue-500 ease-in-out transition-all hover:scale-110 duration-250 ring-white overflow-hidden shadow-md bg-gray-400">
              
            </div>

          </div>

      </div>
    </div>
  )
}
