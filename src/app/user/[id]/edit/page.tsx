import { getUserById } from "@/services/data-table/getUserById";
import EditUserForm from "./EditUserForm";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{id: string}>
}

export default async function EditUserPage({ params }: Props) {
  const { id } = await params;
  const user = await getUserById(id)
  
  if (!user) notFound()
  
  return (
    <EditUserForm 
    user={user}
    />
  )
}