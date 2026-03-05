export interface loginState {
  error?: string;
  details?: {
    [key: string]: { errors: string[] }
  };
}