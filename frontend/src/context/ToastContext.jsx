import React, { createContext, useState, useCallback, useMemo } from 'react';
import SvgIcon from '../components/common/SvgIcon';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 180);
  }, []);

  const addToast = useCallback((titleOrMsg, descOrDuration, explicitDuration = 4000, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    let title = '';
    let description = '';
    let durationMs = 4000;

    if (typeof descOrDuration === 'string') {
      title = titleOrMsg;
      description = descOrDuration;
      durationMs = typeof explicitDuration === 'number' ? explicitDuration : 4000;
    } else {
      title = titleOrMsg;
      description = '';
      durationMs = typeof descOrDuration === 'number' ? descOrDuration : 4000;
    }

    const newToast = { id, title, description, type, isExiting: false };

    setToasts((prev) => [...prev, newToast]);

    if (durationMs > 0) {
      setTimeout(() => {
        removeToast(id);
      }, durationMs);
    }
  }, [removeToast]);

  const toastMethods = useMemo(
    () => ({
      success: (title, desc, dur) => addToast(title, desc, dur, 'success'),
      warning: (title, desc, dur) => addToast(title, desc, dur, 'warning'),
      error: (title, desc, dur) => addToast(title, desc, dur, 'error'),
      info: (title, desc, dur) => addToast(title, desc, dur, 'info'),
      remove: removeToast,
    }),
    [addToast, removeToast]
  );

  return (
    <ToastContext.Provider value={toastMethods}>
      {children}

      {/* Floating Stacked Notification Hub (Top Right) */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          let bgClasses = 'bg-white border-stone-200 text-stone-800';
          let iconName = 'alert';
          let iconColor = 'text-stone-500';

          if (toast.type === 'success') {
            bgClasses = 'bg-white border-emerald-200 text-emerald-900';
            iconName = 'check';
            iconColor = 'text-emerald-600';
          } else if (toast.type === 'warning') {
            bgClasses = 'bg-white border-amber-200 text-amber-900';
            iconName = 'alert';
            iconColor = 'text-amber-600';
          } else if (toast.type === 'error') {
            bgClasses = 'bg-white border-rose-200 text-rose-900';
            iconName = 'alert';
            iconColor = 'text-rose-600';
          } else if (toast.type === 'info') {
            bgClasses = 'bg-white border-teal-200 text-teal-900';
            iconName = 'coffee';
            iconColor = 'text-brand-teal';
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border soft-card-floating text-xs font-medium shadow-soft-modal transition-all transform duration-180 ease-out ${
                toast.isExiting
                  ? 'opacity-0 -translate-y-2 scale-95'
                  : 'animate-in slide-in-from-top-2 opacity-100 translate-y-0 scale-100'
              } ${bgClasses}`}
            >
              <div className={`mt-0.5 flex-shrink-0 ${iconColor}`}>
                <SvgIcon name={iconName} size={17} />
              </div>
              <div className="flex-1 leading-relaxed">
                <div className="font-bold text-slate-900">{toast.title}</div>
                {toast.description && (
                  <div className="text-[11.5px] text-stone-600 mt-0.5">{toast.description}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-stone-400 hover:text-stone-600 transition-colors p-0.5 ml-1"
                aria-label="Dismiss toast"
              >
                <SvgIcon name="x" size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default ToastProvider;
