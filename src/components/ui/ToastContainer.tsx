import { AnimatePresence, motion } from 'motion/react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useFinance();

  return (
    <div
      className="fixed top-[4.25rem] sm:top-[4.5rem] right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const icon =
            toast.variant === 'success' ? (
              <CheckCircle2 size={18} className="text-[#22C55E] shrink-0" />
            ) : toast.variant === 'error' ? (
              <AlertOctagon size={18} className="text-[#F43F5E] shrink-0" />
            ) : toast.variant === 'warning' ? (
              <AlertTriangle size={18} className="text-amber-500 shrink-0" />
            ) : (
              <Info size={18} className="text-[#22D3EE] shrink-0" />
            );

          const progressColor =
            toast.variant === 'success'
              ? 'bg-[#22C55E]'
              : toast.variant === 'error'
              ? 'bg-[#F43F5E]'
              : toast.variant === 'warning'
              ? 'bg-amber-500'
              : 'bg-[#22D3EE]';

          return (
            <motion.div
              key={toast.id}
              layout
              role="status"
              initial={{ opacity: 0, x: 24, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.95 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="pointer-events-auto relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#17243A] shadow-xl"
            >
              <div className="flex items-start gap-3 p-3.5">
                <div className="mt-0.5">{icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label={`Dismiss notification ${toast.title}`}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 3.8, ease: 'linear' }}
                className={`h-0.5 w-full origin-left ${progressColor}`}
                aria-hidden="true"
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
