import { Suspense } from 'react';
import ActivateClient from './ActivateClient';

export default function ActivatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ActivateClient />
    </Suspense>
  );
}
