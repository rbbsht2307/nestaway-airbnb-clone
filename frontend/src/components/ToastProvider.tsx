"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismiss = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container */}
      <div className="pointer-events-none fixed bottom-24 left-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto flex items-center gap-2.5 rounded-2xl border bg-surface/90 px-4 py-3 text-sm font-medium shadow-pop backdrop-blur-md ${
              toast.type === "error"
                ? "border-red-200 text-red-700 dark:border-red-500/40 dark:text-red-300"
                : toast.type === "info"
                ? "border-line text-ink"
                : "border-emerald-200 text-ink dark:border-emerald-500/40"
            }`}
          >
            {toast.type === "success" && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            )}
            {toast.type === "info" && (
              <Info className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="cursor-pointer rounded-full p-0.5 text-muted transition hover:text-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
