import type { UserRole, UserStatus } from './user';

export interface GetUserResponse {
  id: number;
  email: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  role: UserRole;
  status: UserStatus;
}
