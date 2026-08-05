import { redirect } from 'next/navigation';
import { ApiServerError } from '@/lib/apiServerFetch';

export function guardAuthError(error: unknown): never {
  if (error instanceof ApiServerError && error.kind === 'auth') {
    redirect('/api/auth/session-expired');
  }
  throw error;
}
