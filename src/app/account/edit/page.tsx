import { getMe } from "@/services/user/getMe";
import EditUserForm from "../../../components/pages/edit/editUser/EditUserForm";

export default async function EditMePage() {
  const me = await getMe();
  return (
    <div className="w-full h-full max-w-7xl">
      <EditUserForm user={me} isSelf={true} />
    </div>
  );
}
