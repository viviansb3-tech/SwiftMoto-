import React from 'react';
import { Bell, X, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SwiftMotoNotificationCenter: React.FC = () => {
  const {
    toasts,
    removeToast,
    notificationPermission,
    requestNotificationPermission,
  } = useApp();

  const getToneClasses = (type: 'success' | 'info' | 'warning' | 'error') => {
    switch (type) {
      case 'success':
        return 'border-[#00827c] text-[#cbfffc]';
      case 'warning':
        return 'border-[#fde9ff]/40 text-[#fde9ff]';
      case 'error':
        return 'border-rose-700 text-[#fde9ff]';
      default:
        return 'border-[#707777]/50 text-[#ffffff]';
    }
  };

  return (
    <div
      aria-live="polite"
      aria-label="SwiftMoto Notifications"
      className="fixed bottom-24 right-4 sm:right-6 z-[1200] flex flex-col gap-3 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {notificationPermission === 'default' && toasts.length === 0 && (
        <div className="pointer-events-auto swift-slide-in-right p-3.5 rounded-[10px] border border-[#00827c]/60 bg-[#011d1c]/95 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[6px] bg-[#003734] border border-[#00827c] flex items-center justify-center flex-shrink-0">
              <Bell className="w-3.5 h-3.5 text-[#cbfffc]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-matter font-medium text-[#ffffff]">
                SwiftMoto Alerts
              </div>
              <div className="text-[10px] font-matter text-[#bbc7c6] truncate">
                Enable system pop-ups for rider & call alerts
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={requestNotificationPermission}
            className="px-2.5 py-1.5 rounded-[6px] bg-[#00827c] hover:bg-[#009b94] text-[#ffffff] text-[10px] font-matter uppercase tracking-[0.1em] flex-shrink-0 transition-colors"
          >
            Enable
          </button>
        </div>
      )}

      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto swift-slide-in-right p-4 rounded-[10px] border bg-[#003734]/95 backdrop-blur-md flex flex-col gap-2 text-xs font-matter ${getToneClasses(toast.type)}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#012624] border border-[#00827c] text-[10px] font-mono font-medium text-[#cbfffc]">
                SM
              </span>
              <span className="text-[11px] font-matter font-medium uppercase tracking-[0.12em] text-[#edfffe]">
                {toast.title || 'SwiftMoto'}
              </span>
              <span className="text-[10px] font-mono text-[#bbc7c6]">
                {toast.timestamp}
              </span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss SwiftMoto notification"
              className="text-[#bbc7c6] hover:text-[#ffffff] transition-colors p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs font-matter text-[#ffffff] leading-snug">
            {toast.message}
          </p>

          {toast.actionLabel && toast.onAction && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  removeToast(toast.id);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#012624] border border-[#00827c] text-[11px] font-matter text-[#cbfffc] hover:text-[#ffffff] transition-colors"
              >
                <span>{toast.actionLabel}</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
