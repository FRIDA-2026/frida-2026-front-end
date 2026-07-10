'use client';

import { handleActivate } from '@/actions/auth/handleActivate';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import ActivateError from './ActivateError';
import ActivateLoading from './ActivateLoading';
import ActivateSuccess from './ActivateSuccess';

export default function ActivateClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error',
  );

  const hasAttempted = useRef(false);

  useEffect(() => {
    if (hasAttempted.current) return;
    hasAttempted.current = true;

    if (!token) return;

    const activateAccount = async () => {
      const state = await handleActivate(token);

      if (state.type === 'success') {
        setStatus('success');
        setTimeout(() => {
          router.push('/login');
        }, 5000);
      } else {
        setStatus('error');
      }
    };

    activateAccount();
  }, [token, router]);

  return (
    <main className="min-h-screen -mt-22 flex items-center justify-center bg-slate-50 p-4">
      {status === 'loading' && <ActivateLoading />}
      {status === 'success' && <ActivateSuccess />}
      {status === 'error' && <ActivateError />}
    </main>
  );
}
