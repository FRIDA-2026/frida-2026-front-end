'use client';

import { useEffect } from 'react';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import type { ActionState } from '@/models/states/ActionState';

export function useActionToast(
  state: ActionState | null,
  onSuccess?: () => void,
  successMessage?: string,
) {
  const toast = useToast();

  useEffect(() => {
    if (state?.type === 'fail' && state.error) {
      toast.error(state.error);
    }

    if (state?.type === 'success') {
      const message = state.message || successMessage;
      if (message) toast.success(message);
      onSuccess?.();
    }
  }, [state, toast, onSuccess, successMessage]);
}
