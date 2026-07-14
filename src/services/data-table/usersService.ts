'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import type { ListUsersParams } from '@/models/data-table/ListUsersParams';
import type { UsersListResponse } from '@/models/data-table/UsersListResponse';
import type { User } from '@/models/user';

export async function listUsers(
  params: ListUsersParams,
): Promise<UsersListResponse> {
  const qs = new URLSearchParams();
  qs.set('limit', String(params.limit));
  qs.set('offset', String(params.offset));

  if (params.email) qs.set('email', params.email);
  if (params.email__ilike) qs.set('email__ilike', params.email__ilike);
  if (params.sort_by) qs.set('sort_by', params.sort_by);
  if (params.order) qs.set('order', params.order);

  return apiServerFetch<UsersListResponse>(`/api/v1/users/?${qs.toString()}`, {
    method: 'GET',
    cache: 'no-store',
  });
}

export async function updateUser(
  userId: string,
  data: Partial<User>,
): Promise<User> {
  return apiServerFetch<User>(`/api/v1/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
    cache: 'no-store',
  });
}

export async function softDeleteUser(userId: string): Promise<true> {
  await apiServerFetch<unknown>(`/api/v1/users/${userId}`, {
    method: 'DELETE',
    cache: 'no-store',
  });
  return true;
}

export async function hardDeleteUser(userId: string): Promise<true> {
  await apiServerFetch<unknown>(`/api/v1/users/${userId}/permanent`, {
    method: 'DELETE',
    cache: 'no-store',
  });
  return true;
}
