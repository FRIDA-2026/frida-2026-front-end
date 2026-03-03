export interface loginState {
  errors?: {
    [key: string]: { errors: string[] }
  } | string, 
  message?: string
}