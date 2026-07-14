import type { User } from '@/models/user';

export type UsersListResponse = {
  total: number;
  limit: number;
  offset: number;
  items: User[];
};
