import { ApiServerError } from '@/lib/apiServerFetch';
import { getMe } from '@/services/user/getMe';
import EditUserForm from '../../../components/pages/edit/editUser/EditUserForm';

export default async function EditMePage() {
  let me;
  try {
    me = await getMe();
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'auth') {
      return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">
            Please log in to view your profile.
          </p>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">
          Unable to load profile. Please try again later.
        </p>
      </div>
    );
  }

  return <EditUserForm user={me} isSelf={true} />;
}
