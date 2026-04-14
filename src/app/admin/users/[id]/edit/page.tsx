import { notFound, redirect } from "next/navigation";
import { ApiServerError } from "@/lib/apiServerFetch";
import { getUserById } from "@/services/user/getUserById";
import EditUserForm from "../../../../../components/pages/editUser/EditUserForm";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: Props) {
  const { id } = await params;

  const user = await (async () => {
    try {
      return await getUserById(id);
    } catch (e) {
      if (e instanceof ApiServerError && e.kind === "auth") {
        redirect("/login");
      }
      throw e;
    }
  })();

  if (!user) notFound();

  return <EditUserForm user={user} />;
}