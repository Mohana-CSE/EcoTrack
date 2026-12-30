import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';

export function ToastStack() {
  const { toasts, dismissToast } = useEcoTrack();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald dark:text-dark-primary shrink-0 mt-0.5" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-light-error dark:text-dark-error shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-light-info dark:text-dark-info shrink-0 mt-0.5" />
          );

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto rounded-[16px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shadow-lg px-4 py-3 flex items-start gap-3 stagger-in"
          >
            {icon}
            <div className="min-w-0 flex-1">
              <p className="font-label text-[13px] font-semibold text-deep-forest dark:text-dark-on-surface">
                {toast.title}
              </p>
              {toast.description && (
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest dark:hover:text-dark-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
