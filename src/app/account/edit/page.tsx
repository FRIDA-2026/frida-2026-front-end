import { getMe } from '@/services/user/getMe';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import EditUserForm from '../../../components/pages/edit/editUser/EditUserForm';

export default function EditMePage() {
  return getMe()
    .catch((error) => guardAuthError(error))
    .then((me) => <EditUserForm user={me} isSelf={true} />);
}
