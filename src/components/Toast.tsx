import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 4000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      className="fixed bottom-5 right-5 sm:top-5 sm:bottom-auto z-50 max-w-sm w-[calc(100vw-2.5rem)]"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-start gap-3 rounded-xl px-4 py-3.5 shadow-lg border ${
          isSuccess
            ? 'bg-[#FFFEF9] dark:bg-[#1B231E] border-[#49664B]/25 dark:border-[#8FA98E]/25 text-[#29382D] dark:text-[#F1EFE6]'
            : 'bg-[#FFFEF9] dark:bg-[#1B231E] border-[#B9382C]/35 dark:border-[#E57368]/35 text-[#29382D] dark:text-[#F1EFE6]'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2
            className="h-5 w-5 text-[#49664B] dark:text-[#94B293] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <AlertCircle
            className="h-5 w-5 text-[#B9382C] dark:text-[#E57368] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
        <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-0.5 rounded text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
