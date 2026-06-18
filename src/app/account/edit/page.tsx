import { getMe } from "@/services/user/getMe";
import EditUserForm from "../../../components/pages/edit/editUser/EditUserForm";

export default async function EditMePage() {
  const me = await getMe();
  return (
    <EditUserForm
      user={me}
      isSelf={true}
    />
  )
}
