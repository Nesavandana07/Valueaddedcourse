import React from 'react';
import { CheckCircle2, Info, Sparkles, Trophy, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 w-80 max-w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((t) => {
        const icon =
          t.tone === 'green' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          ) : t.tone === 'amber' ? (
            <Trophy className="w-4 h-4 text-amber-500" />
          ) : t.tone === 'blue' ? (
            <Info className="w-4 h-4 text-blue-500" />
          ) : (
            <Sparkles className="w-4 h-4 text-violet-500" />
          );
        return (
          <div
            key={t.id}
            className="pointer-events-auto glass-card rounded-2xl p-3.5 shadow-glow animate-fade-in-up flex items-start gap-3 border-violet-300/40 dark:border-violet-500/30"
          >
            <div className="mt-0.5 rounded-xl bg-white/80 dark:bg-white/10 p-1.5 shadow-sm">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white">{t.title}</p>
              <p className="text-[11px] text-slate-600 dark:text-violet-200/80 mt-0.5 leading-snug">{t.message}</p>
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
