export type UserRole = "ADMIN" | "CLIENT"
export type UserStatus =
  | "ACTIVE"
  | "DISABLED"
  | "DELETED"
  | "PENDING"
  
export type User = {
  id: number
  first_name: string
  middle_name?: string | null
  last_name: string
  email: string
  role: UserRole
  status: UserStatus
}