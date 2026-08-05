import { getMe } from '@/services/user/getMe';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import EditUserForm from '../../../components/pages/edit/editUser/EditUserForm';

export default async function EditMePage() {
  const me = await getMe().catch((error) => guardAuthError(error));

  return <EditUserForm user={me} isSelf={true} />;
}
