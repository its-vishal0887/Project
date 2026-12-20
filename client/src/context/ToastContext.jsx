import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3500);
  }, []);

  const hideToast = useCallback(() => setToast(null), []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg border ${
            toast.type === "error"
              ? "bg-red-600 text-white border-red-500"
              : toast.type === "success"
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-gray-900 text-white border-white/10"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={hideToast}
            aria-label="Dismiss notification"
            className="text-white/80 hover:text-white font-bold"
          >
            ×
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {}, hideToast: () => {} };
  }
  return ctx;
};
