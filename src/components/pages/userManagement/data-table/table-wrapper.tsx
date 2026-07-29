'use client';

import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import type { User } from '@/models/user';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';

import { ListPage } from '@/components/ui/pages/ListPage';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { buildUserColumns } from './columns';
import {
  softDeleteUser,
  hardDeleteUser,
} from '@/services/data-table/usersService';
import { useCallback, useMemo, useState } from 'react';

type Props = {
  data: User[];
  total: number;
  subtitle?: string;
};

export function TableWrapper({ data, total, subtitle }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [confirmTarget, setConfirmTarget] = useState<{
    user: User;
    mode: 'soft' | 'hard';
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSoftDelete = useCallback(async (user: User) => {
    setConfirmTarget({ user, mode: 'soft' });
  }, []);

  const handleHardDelete = useCallback(
    async (user: User) => {
      if (user.status !== 'DELETED') {
        toast.error(
          'You can only permanently delete users who have already been soft deleted.',
        );
        return;
      }
      setConfirmTarget({ user, mode: 'hard' });
    },
    [toast],
  );

  const handleEdit = useCallback(
    (user: User) => router.push(`/admin/users/${user.id}/edit`),
    [router],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!confirmTarget) return;
    setIsDeleting(true);
    const { user, mode } = confirmTarget;
    try {
      if (mode === 'soft') {
        await softDeleteUser(String(user.id));
      } else {
        await hardDeleteUser(String(user.id));
      }
      setConfirmTarget(null);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error(
        mode === 'soft'
          ? `Error disabling user: ${msg}`
          : `Error permanently deleting user: ${msg}`,
      );
      setConfirmTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }, [confirmTarget, router, toast]);

  const handleCancelDelete = useCallback(() => {
    setConfirmTarget(null);
  }, []);

  const columns = useMemo(
    () =>
      buildUserColumns({
        onEdit: handleEdit,
        onSoftDelete: handleSoftDelete,
        onHardDelete: handleHardDelete,
      }),
    [handleEdit, handleSoftDelete, handleHardDelete],
  );

  return (
    <>
      <ListPage<User>
        title="User Management"
        subtitle={subtitle}
        columns={columns}
        data={data}
        total={total}
        searchPlaceholder="Search by email..."
        emptyState={{
          icon: Users,
          title: 'No users found',
          description: 'No users match your search.',
        }}
      />
      <ConfirmationModal
        isOpen={!!confirmTarget}
        title={
          confirmTarget?.mode === 'soft'
            ? 'Disable user'
            : 'Permanently delete user'
        }
        message={
          confirmTarget?.mode === 'soft'
            ? `Are you sure you want to disable the user ${confirmTarget?.user.email}?`
            : `Are you sure you want to permanently delete the user ${confirmTarget?.user.email}? This action is irreversible!`
        }
        confirmLabel={
          confirmTarget?.mode === 'soft' ? 'Disable' : 'Delete permanently'
        }
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}
