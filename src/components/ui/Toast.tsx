import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
export type ToastType = 'success' | 'error';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  exiting: boolean;
}

interface ToastContextValue {
  showToast: (type: ToastType, message: string) => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────
const ToastContext = createContext<ToastContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

// ─── Provider ────────────────────────────────────────────────────────────────
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = useCallback((id: string) => {
    // Mark as exiting first (play exit animation)
    setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
    // Remove after animation
    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
      timers.current.delete(id);
    }, 220);
    timers.current.set(id + '-exit', timer);
  }, []);

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, type, message, exiting: false }]);

    const timer = setTimeout(() => removeToast(id), 4500);
    timers.current.set(id, timer);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 w-80 max-w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map(toast => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ─── Toast Item ──────────────────────────────────────────────────────────────
function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const isSuccess = toast.type === 'success';

  const containerStyle: React.CSSProperties = {
    background: isSuccess ? 'var(--success-bg)' : 'var(--error-bg)',
    border: `1px solid ${isSuccess ? 'var(--success-border)' : 'var(--error-border)'}`,
    color: isSuccess ? 'var(--success-text)' : 'var(--error-text)',
    backdropFilter: 'blur(12px)',
  };

  return (
    <div
      role="alert"
      style={containerStyle}
      className={`
        pointer-events-auto flex items-start gap-3 rounded-xl p-4 shadow-lg
        ${toast.exiting ? 'toast-out' : 'toast-in'}
      `}
    >
      <span className="shrink-0 mt-0.5">
        {isSuccess
          ? <CheckCircle size={18} aria-hidden="true" />
          : <XCircle size={18} aria-hidden="true" />
        }
      </span>

      <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>

      <button
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 mt-0.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
