import { useState, useEffect, useCallback } from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

let toastId = 0;
const listeners = new Set<(toast: Toast) => void>();

export function showToast(message: string, type: Toast['type'] = 'success') {
  const toast: Toast = { id: String(++toastId), message, type };
  listeners.forEach((fn) => fn(toast));
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Toast) => {
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 4000);
  }, []);

  useEffect(() => {
    listeners.add(addToast);
    return () => { listeners.delete(addToast); };
  }, [addToast]);

  const typeStyles: Record<Toast['type'], string> = {
    success: 'border-success-500/40 bg-success-500/10',
    error: 'border-danger-500/40 bg-danger-500/10',
    info: 'border-primary-500/40 bg-primary-500/10',
  };

  const typeIcons: Record<Toast['type'], string> = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
  };

  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-slide-up pointer-events-auto flex items-center gap-3 rounded-xl border px-5 py-3.5 shadow-2xl backdrop-blur-xl ${typeStyles[toast.type]}`}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-sm font-bold">
            {typeIcons[toast.type]}
          </span>
          <span className="text-sm font-medium text-surface-100">{toast.message}</span>
          <button
            onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            className="ml-2 text-surface-400 hover:text-surface-200 transition-colors"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
