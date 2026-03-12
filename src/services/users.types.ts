// Internal user service types (for API communication only)
import type { User } from "@/models/user"

export type UsersListResponse = {
  total: number
  limit: number
  offset: number
  items: User[]
}

export type ListUsersParams = {
  limit: number
  offset: number
  email?: string
  email__like?: string
}