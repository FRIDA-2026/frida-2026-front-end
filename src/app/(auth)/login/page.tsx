import { Suspense } from 'react';
import LoginClient from './LoginClient';

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-full flex items-center justify-center p-4">Loading...</div>}>
      <LoginClient />
    </Suspense>
  );
}
