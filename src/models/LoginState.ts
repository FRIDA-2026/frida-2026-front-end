export interface LoginState {
  error?: string;
  details?: {
    [key: string]: { errors: string[] }
  };
}