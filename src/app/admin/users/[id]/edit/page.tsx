import { notFound, redirect } from "next/navigation";
import { ApiServerError } from "@/lib/apiServerFetch";
import { getUserById } from "@/services/user/getUserById";
import EditUserForm from "../../../../../components/pages/edit/editUser/EditUserForm";
import { getMe } from "@/services/user/getMe";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: Props) {
  const me = await getMe();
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

  if (me.id === +id) {
    return <EditUserForm user={user} isSelf={true} />
  } else {
    return <EditUserForm user={user} isSelf={false} />
  }
}