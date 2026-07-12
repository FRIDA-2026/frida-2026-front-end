import { getMe } from "@/services/user/getMe";
import EditUserForm from "../../../components/pages/edit/editUser/EditUserForm";

export default async function EditMePage() {
  try {
    const me = await getMe();
    return (
      <EditUserForm user={me} isSelf={true} />
    );
  } catch {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-500">
          Unable to load profile. Please try logging in again.
        </p>
      </div>
    );
  }
}
