'use client';

import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';


export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextValue {
  toast: (opts: Omit<ToastItem, 'id'>) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}


const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}


export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((opts: Omit<ToastItem, 'id'>) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => {
      const next = [...prev, { ...opts, id }];
      return next.slice(-5); // cap at 5 visible
    });
  }, []);

  const success = useCallback(
    (message: string, title?: string) => toast({ variant: 'success', message, title }),
    [toast]
  );
  const error = useCallback(
    (message: string, title?: string) => toast({ variant: 'error', message, title, duration: 6000 }),
    [toast]
  );
  const warning = useCallback(
    (message: string, title?: string) => toast({ variant: 'warning', message, title }),
    [toast]
  );
  const info = useCallback(
    (message: string, title?: string) => toast({ variant: 'info', message, title }),
    [toast]
  );

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info }}>
      {children}
      <ToastRegion toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}


function ToastRegion({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-9999 flex flex-col gap-2.5 items-end w-[min(380px,calc(100vw-2.5rem))]"
    >
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}


const VARIANTS: Record<
  ToastVariant,
  { icon: React.ReactNode; accent: string; iconBg: string; iconColor: string; bar: string }
> = {
  success: {
    icon: <CheckCircle2 size={15} strokeWidth={2.5} />,
    accent: 'border-l-[#22c55e]',
    iconBg: 'bg-[#dcfce7]',
    iconColor: 'text-[#16a34a]',
    bar: 'bg-[#22c55e]',
  },
  error: {
    icon: <AlertCircle size={15} strokeWidth={2.5} />,
    accent: 'border-l-[#ef4444]',
    iconBg: 'bg-[#fee2e2]',
    iconColor: 'text-[#dc2626]',
    bar: 'bg-[#ef4444]',
  },
  warning: {
    icon: <AlertTriangle size={15} strokeWidth={2.5} />,
    accent: 'border-l-[#f59e0b]',
    iconBg: 'bg-[#fef3c7]',
    iconColor: 'text-[#d97706]',
    bar: 'bg-[#f59e0b]',
  },
  info: {
    icon: <Info size={15} strokeWidth={2.5} />,
    accent: 'border-l-[#3b82f6]',
    iconBg: 'bg-[#dbeafe]',
    iconColor: 'text-[#2563eb]',
    bar: 'bg-[#3b82f6]',
  },
};


function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const { variant, title, message, duration = 4500, id } = toast;
  const cfg = VARIANTS[variant];
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track elapsed so progress bar resumes correctly after hover
  const startedAt = useRef(0);
  const remainingRef = useRef(duration);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const dismiss = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => onDismiss(id), 320);
  }, [exiting, id, onDismiss]);

  useEffect(() => {
    timerRef.current = setTimeout(dismiss, duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [dismiss, duration]);

  const handleMouseEnter = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    remainingRef.current -= Date.now() - startedAt.current;
    setPaused(true);
  };

  const handleMouseLeave = () => {
    startedAt.current = Date.now();
    setPaused(false);
    timerRef.current = setTimeout(dismiss, Math.max(remainingRef.current, 800));
  };

  return (
    <div
      role="alert"
      aria-atomic="true"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        animation: exiting
          ? 'toast-out 0.32s cubic-bezier(0.4, 0, 1, 1) forwards'
          : 'toast-in 0.46s cubic-bezier(0.22, 1, 0.36, 1) both',
      }}
      className={`
        relative w-full overflow-hidden
        bg-white border border-zinc-200 border-l-[3.5px] ${cfg.accent}
        rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.10),0_2px_8px_rgba(0,0,0,0.06)]
        flex items-start gap-3 px-4 py-3.5
      `}
    >
      <span
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.55) 50%, transparent 60%)',
          animation: 'toast-shimmer 0.7s 0.15s ease-out forwards',
          opacity: 0,
        }}
      />

      <span className="relative shrink-0 mt-0.5">
        <span
          aria-hidden
          className={`absolute inset-0 rounded-lg ${cfg.iconBg}`}
          style={{ animation: 'toast-ripple 0.6s 0.1s ease-out forwards', opacity: 0 }}
        />
        <span
          className={`relative w-6.5 h-6.5 rounded-lg flex items-center justify-center ${cfg.iconBg} ${cfg.iconColor}`}
          style={{ animation: 'toast-icon-pop 0.5s 0.08s cubic-bezier(0.34, 1.56, 0.64, 1) both' }}
        >
          {cfg.icon}
        </span>
      </span>

      <div className="flex-1 min-w-0 pt-0.5">
        {title && (
          <p
            className="font-display text-[0.8125rem] font-bold text-zinc-900 leading-tight mb-0.5"
            style={{ animation: 'toast-content-rise 0.35s 0.14s ease-out both' }}
          >
            {title}
          </p>
        )}
        <p
          className="text-[0.8125rem] text-zinc-600 leading-snug"
          style={{ animation: 'toast-content-rise 0.35s 0.22s ease-out both' }}
        >
          {message}
        </p>
      </div>

      <button
        onClick={dismiss}
        aria-label="Dismiss notification"
        className="shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors mt-0.5"
        style={{ animation: 'toast-content-rise 0.35s 0.28s ease-out both' }}
      >
        <X size={13} strokeWidth={2.5} />
      </button>

      <span
        aria-hidden
        className={`absolute bottom-0 left-0 h-[2.5px] ${cfg.bar} rounded-full opacity-50`}
        style={{
          animation: `toast-progress ${duration}ms linear forwards`,
          animationPlayState: paused ? 'paused' : 'running',
        }}
      />
    </div>
  );
}
