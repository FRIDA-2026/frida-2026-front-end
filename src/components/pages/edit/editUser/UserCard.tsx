interface UserCardProps {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
}

export default function UserCard({
  firstName,
  middleName,
  lastName,
  email,
}: UserCardProps) {
  return (
    <div className="flex flex-col sm:flex-row w-full gap-6 sm:gap-8 bg-card rounded-2xl shadow-xl border border-border p-5 sm:p-8 sm:px-10 items-center">
      <div className="flex flex-col gap-1 items-center sm:items-start min-w-0 flex-1">
        <p className="text-foreground font-bold text-2xl sm:text-3xl text-center sm:text-left wrap-break-word w-full">
          {firstName} {middleName && middleName} {lastName}
        </p>
        <p className="text-muted-foreground text-base sm:text-lg wrap-break-word w-full">
          {email}
        </p>
      </div>
    </div>
  );
}
