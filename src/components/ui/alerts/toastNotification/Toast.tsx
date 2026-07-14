'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useMemo,
} from 'react';

// ── Types ──────────────────────────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface ToastOptions {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  toast: {
    success: (title: string, message?: string, duration?: number) => number;
    error: (title: string, message?: string, duration?: number) => number;
    warning: (title: string, message?: string, duration?: number) => number;
    info: (title: string, message?: string, duration?: number) => number;
    loading: (title: string, message?: string) => number;
    custom: (opts: ToastOptions) => number;
    dismiss: (id: number) => void;
  };
}

// ── Context ────────────────────────────────────────────────────────────────
const ToastContext = createContext<ToastContextValue | null>(null);

// ── Variants ───────────────────────────────────────────────────────────────
const VARIANTS: Record<ToastType, { bar: string; icon: string }> = {
  success: { bar: 'bg-success', icon: 'text-success' },
  error: { bar: 'bg-destructive', icon: 'text-destructive' },
  warning: { bar: 'bg-warning', icon: 'text-warning' },
  info: { bar: 'bg-info', icon: 'text-info' },
  loading: { bar: 'bg-indigo-500', icon: 'text-indigo-500' },
};

// ── Icons ──────────────────────────────────────────────────────────────────
const SuccessIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);
const ErrorIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);
const WarningIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
    />
  </svg>
);
const InfoIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-3.75h.008v.008H12V8.25z"
    />
  </svg>
);
const LoadingIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="w-5 h-5 animate-spin"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
    />
  </svg>
);
const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="w-4 h-4"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18 18 6M6 6l12 12"
    />
  </svg>
);

const ToastIcon: Record<ToastType, () => ReactNode> = {
  success: SuccessIcon,
  error: ErrorIcon,
  warning: WarningIcon,
  info: InfoIcon,
  loading: LoadingIcon,
};

// ── Single Toast ───────────────────────────────────────────────────────────
interface ToastProps extends ToastItem {
  onRemove: (id: number) => void;
}

function Toast({
  id,
  type,
  title,
  message,
  duration = 4000,
  onRemove,
}: ToastProps) {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(100);
  const variant = VARIANTS[type];
  const Icon = ToastIcon[type];

  const dismiss = useCallback(() => {
    setLeaving(true);
    setTimeout(() => onRemove(id), 350);
  }, [id, onRemove]);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 20);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (type === 'loading' || !duration) return;
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(interval);
        dismiss();
      }
    }, 30);
    return () => clearInterval(interval);
  }, [type, duration, dismiss]);

  return (
    <div
      style={{
        transform: visible && !leaving ? 'translateX(0)' : 'translateX(120%)',
        opacity: visible && !leaving ? 1 : 0,
        transition:
          'transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.35s ease',
      }}
      className="relative w-80 max-w-[calc(100vw-2rem)] bg-card rounded-2xl shadow-2xl overflow-hidden border border-border pointer-events-auto"
    >
      {/* Content */}
      <div className="flex items-start gap-3 px-4 py-3.5 pl-5">
        <span className={`mt-0.5 shrink-0 ${variant.icon}`}>
          <Icon />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-foreground tracking-tight leading-tight">
            {title}
          </p>
          {message && (
            <p className="text-[13px] text-muted-foreground mt-0.5 leading-snug">
              {message}
            </p>
          )}
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss notification"
          type="button"
          className="shrink-0 mt-0.5 text-muted-foreground/80 hover:text-muted-foreground transition-colors hover:cursor-pointer"
        >
          <CloseIcon />
        </button>
      </div>

      {/* Bottom countdown bar */}
      {type !== 'loading' && duration && (
        <div className="h-[3px] bg-muted">
          <div
            className={`h-full ${variant.bar}`}
            style={{ width: `${progress}%`, transition: 'width 30ms linear' }}
          />
        </div>
      )}
    </div>
  );
}

// ── Provider ───────────────────────────────────────────────────────────────
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const add = useCallback((opts: ToastOptions): number => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, ...opts }]);
    return id;
  }, []);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useMemo<ToastContextValue['toast']>(
    () => ({
      success: (title, message, duration) =>
        add({ type: 'success', title, message, duration }),
      error: (title, message, duration) =>
        add({ type: 'error', title, message, duration }),
      warning: (title, message, duration) =>
        add({ type: 'warning', title, message, duration }),
      info: (title, message, duration) =>
        add({ type: 'info', title, message, duration }),
      loading: (title, message) =>
        add({ type: 'loading', title, message, duration: 0 }),
      custom: (opts) => add(opts),
      dismiss: remove,
    }),
    [add, remove],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      {/* Toast container — rendered once, here, for the entire app */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <Toast key={t.id} {...t} onRemove={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ── useToast hook ──────────────────────────────────────────────────────────
export function useToast(): ToastContextValue['toast'] {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx.toast;
}
