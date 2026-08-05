import { listUsers } from '@/services/data-table/usersService';
import type { ListUsersParams } from '@/services/data-table/users.types';
import type { User } from '@/models/user';
import { TableWrapper } from '@/components/pages/userManagement/data-table/table-wrapper';
import type { UserListPageProps } from '@/models/UserListPageProps';
import { asString, asNumber } from '@/services/data-table/params';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import { Suspense } from 'react';

function buildListQuery(
  sp: Record<string, string | string[] | undefined>,
): ListUsersParams {
  const page = asNumber(sp.page, 1);
  const perPage = asNumber(sp.per_page, 10);
  const search = asString(sp.search).trim();
  const sort = asString(sp.sort);
  const sortBy = asString(sp.sort_by);

  return {
    limit: perPage,
    offset: (page - 1) * perPage,
    email__ilike: search || undefined,
    sort_by: sortBy || undefined,
    order: sort === 'asc' || sort === 'desc' ? sort : undefined,
  };
}

async function resolveListQuery(
  searchParams: UserListPageProps['searchParams'],
): Promise<ListUsersParams> {
  const sp =
    searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  return buildListQuery(sp);
}

export default async function UserListPage({
  searchParams,
}: UserListPageProps) {
  const query = await resolveListQuery(searchParams);

  let res: { items: User[]; total: number };

  try {
    res = await listUsers(query);
  } catch (error) {
    guardAuthError(error);
  }

  return (
    <div className="space-y-4">
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-muted rounded-lg" />}
      >
        <TableWrapper
          data={res.items}
          total={res.total}
          subtitle="Manage system users."
        />
      </Suspense>
    </div>
  );
}
