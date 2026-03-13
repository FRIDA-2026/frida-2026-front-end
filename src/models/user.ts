export type UserRole = "ADMIN" | "CLIENT"

export type User = {
  id: number
  first_name: string
  middle_name?: string | null
  last_name: string
  email: string
  role?: UserRole
  is_active?: boolean
}