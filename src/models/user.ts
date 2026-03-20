export type UserRole = "ADMIN" | "CLIENT"
export type UserStatus = "PENDING" | "ACTIVE" | "DISABLED" | "DELETED"

export type User = {
  id: number
  first_name: string
  middle_name?: string | null
  last_name: string
  email: string
  role?: UserRole
  status?: UserStatus
}