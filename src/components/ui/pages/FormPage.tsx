'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useActionState } from 'react';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { PageHeader } from '@/components/ui/layout/PageHeader';
import { Button } from '@/components/ui/shadcn/button';
import { getFieldError } from '@/lib/a11y';
import { cn } from '@/lib/utils';

export interface FormPageContext<TEntity> {
  state: Record<string, unknown> | null;
  formAction: (payload: FormData) => void;
  isPending: boolean;
  entity: TEntity | undefined;
  mode: 'create' | 'edit';
  fieldError: (fieldName: string) => { errors: string[] } | undefined;
}

interface FormPageProps<TEntity> {
  entity?: TEntity;
  title: { create: string; edit: string };
  subtitle?: { create?: string; edit?: string };
  backHref?: string;
  action: (
    prevState: Record<string, unknown> | null,
    formData: FormData,
  ) => Promise<Record<string, unknown>>;
  initialState?: Record<string, unknown> | null;
  successRedirect?: string | ((result: Record<string, unknown>) => string);
  onSuccess?: (result: Record<string, unknown>) => void;
  maxWidth?: 'sm' | 'md' | 'lg' | 'full';
  children: (ctx: FormPageContext<TEntity>) => React.ReactNode;
  className?: string;
}

const maxWidthClasses = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  full: 'w-full',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function FormPage<TEntity = any>({
  entity,
  title,
  subtitle,
  backHref,
  action,
  initialState = null,
  successRedirect,
  onSuccess,
  maxWidth = 'lg',
  children,
  className,
}: FormPageProps<TEntity>) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(action, initialState);
  const toast = useToast();
  const mode: 'create' | 'edit' = entity ? 'edit' : 'create';

  const fieldError = React.useCallback(
    (fieldName: string) => {
      if (!state || state.type !== 'fail') return undefined;
      const details = (state as Record<string, unknown>).details as
        | Record<string, { errors: string[] }>
        | undefined;
      return getFieldError(details, fieldName);
    },
    [state],
  );

  React.useEffect(() => {
    if (state && (state as Record<string, unknown>).type === 'success') {
      if (successRedirect) {
        const redirectTo =
          typeof successRedirect === 'function'
            ? successRedirect(state)
            : successRedirect;
        router.push(redirectTo);
      }
      onSuccess?.(state);
    }
    if (state && (state as Record<string, unknown>).type === 'fail') {
      const error = (state as Record<string, unknown>).error as string | null;
      if (error) toast.error(error);
    }
  }, [state, successRedirect, onSuccess, router, toast]);

  const currentTitle = mode === 'create' ? title.create : title.edit;
  const currentSubtitle = mode === 'create' ? subtitle?.create : subtitle?.edit;

  return (
    <div className={cn('space-y-6', className)}>
      <PageHeader
        title={currentTitle}
        subtitle={currentSubtitle}
        backHref={backHref}
      />

      <div className={cn('w-full', maxWidthClasses[maxWidth])}>
        {children({
          state,
          formAction,
          isPending,
          entity,
          mode,
          fieldError,
        })}
      </div>
    </div>
  );
}

export function FormSubmitButton({
  isPending,
  label,
  disabled,
  className,
}: {
  isPending: boolean;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      disabled={isPending || disabled}
      className={cn('w-full sm:w-auto hover:cursor-pointer', className)}
    >
      {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
      {label ?? 'Save'}
    </Button>
  );
}
