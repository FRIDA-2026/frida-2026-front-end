import { notFound } from 'next/navigation';
import { getUserById } from '@/services/user/getUserById';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import EditUserForm from '../../../../../components/pages/edit/editUser/EditUserForm';
import { getMe } from '@/services/user/getMe';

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
      guardAuthError(e);
    }
  })();

  if (!user) notFound();

  return (
    <EditUserForm user={user} isSelf={me.id === +id} backHref="/admin/users" />
  );
}
