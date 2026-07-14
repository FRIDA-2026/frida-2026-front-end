export interface AuthSuccess {
  type: 'success';
}

export interface AuthFail {
  type: 'fail';
  error?: string;
  details?: {
    [key: string]: { errors: string[] };
  };
}

export type AuthState = AuthSuccess | AuthFail;
