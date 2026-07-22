'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ColumnDef } from '@tanstack/react-table';
import type { User } from '@/models/user';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';

import { ListPage } from '@/components/ui/pages/ListPage';
import { buildUserColumns } from './columns';
import {
  softDeleteUser,
  hardDeleteUser,
} from '@/services/data-table/usersService';

type Props = {
  data: User[];
  total: number;
  page: number;
  perPage: number;
  search: string;
  sort: 'asc' | 'desc';
  sortBy: string;
};

export function TableWrapper({
  data,
  total,
  page,
  perPage,
  search,
  sort,
  sortBy,
}: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const toast = useToast();
  const [searchDraft, setSearchDraft] = React.useState(search);

  React.useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  const pushParams = React.useCallback(
    (patch: Record<string, string>) => {
      const params = new URLSearchParams(sp?.toString() ?? '');
      for (const [k, v] of Object.entries(patch)) {
        if (!v) params.delete(k);
        else params.set(k, v);
      }
      const qs = params.toString();
      const pathname = window.location.pathname;
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, sp],
  );

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      if (searchDraft !== search) {
        pushParams({ page: '1', search: searchDraft });
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchDraft, pushParams, search]);

  const onSearchChange = React.useCallback((value: string) => {
    setSearchDraft(value);
  }, []);

  const onPerPageChange = React.useCallback(
    (value: number) => pushParams({ page: '1', per_page: String(value) }),
    [pushParams],
  );

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const onPrevPage = React.useCallback(
    () => pushParams({ page: String(Math.max(1, page - 1)) }),
    [page, pushParams],
  );

  const onNextPage = React.useCallback(
    () => pushParams({ page: String(Math.min(totalPages, page + 1)) }),
    [page, pushParams, totalPages],
  );

  // HANDLER: sort any column, not just email.
  const onToggleSort = React.useCallback(
    (columnId: string) => {
      let newDirection: 'asc' | 'desc';

      if (!sortBy) {
        // Clean URL, first click → desc
        newDirection = 'desc';
      } else if (sortBy === columnId) {
        // Repeated click → toggles
        newDirection = sort === 'asc' ? 'desc' : 'asc';
      } else {
        // Switched columns → always ascending
        newDirection = 'asc';
      }

      pushParams({ sort: newDirection, sort_by: columnId, page: '1' });
    },
    [pushParams, sortBy, sort],
  );

  const handleSoftDelete = React.useCallback(
    async (u: User) => {
      if (
        !window.confirm(
          `Are you sure you want to disable (soft delete) the user ${u.email}?`,
        )
      )
        return;
      try {
        await softDeleteUser(String(u.id));
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        toast.error(`Error disabling user: ${msg}`);
      }
    },
    [router, toast],
  );

  const handleHardDelete = React.useCallback(
    async (u: User) => {
      // You can only hard delete if it has already been soft deleted.
      if (u.status !== 'DELETED') {
        toast.error(
          'You can only permanently delete users who have already been soft deleted.',
        );
        return;
      }

      if (
        !window.confirm(
          `Are you sure you want to permanently delete the user ${u.email}? This action is irreversible!`,
        )
      )
        return;
      try {
        await hardDeleteUser(String(u.id));
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        toast.error(`Error permanently deleting user: ${msg}`);
      }
    },
    [router, toast],
  );

  const handleEdit = React.useCallback(
    (u: User) => {
      router.push(`/admin/users/${u.id}/edit`);
    },
    [router],
  );

  const columns: ColumnDef<User>[] = React.useMemo(
    () =>
      buildUserColumns({
        onEdit: handleEdit,
        onSoftDelete: handleSoftDelete,
        onHardDelete: handleHardDelete,
      }),
    [handleEdit, handleSoftDelete, handleHardDelete],
  );

  return (
  <ListPage<User>
    title="User Management"
    columns={columns}
    data={data}
    total={total}
    page={page}
    perPage={perPage}
    search={searchDraft}
    sort={sort}
    sortBy={sortBy}

    onSearchChange={onSearchChange}
    onPageChange={(p) => pushParams({ page: String(p) })}
    onPerPageChange={onPerPageChange}
    onPrevPage={onPrevPage}
    onNextPage={onNextPage}
    onToggleSort={onToggleSort}

    searchPlaceholder="Search by email..."
  />
)
}
