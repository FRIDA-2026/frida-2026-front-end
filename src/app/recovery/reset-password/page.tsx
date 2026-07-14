import { Suspense } from 'react';
import ResetPasswordForm from '@/components/pages/recovery/reset-password/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-4">Loading...</div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
