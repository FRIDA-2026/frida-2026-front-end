export type ListUsersParams = {
  limit: number;
  offset: number;
  email?: string;
  email__ilike?: string;
  sort_by?: string;
  order?: 'asc' | 'desc';
};
