import { useEffect, useState } from 'react';
import { CheckCircle2, CloudDownload } from 'lucide-react';
import type { Equation } from '@/types/equation';
import { useLocale } from '@/lib/i18n';
import {
  OFFLINE_CHANGE_EVENT,
  isEquationSavedOffline,
  removeEquationOffline,
  saveEquationOffline,
  warmServiceWorkerForEquation,
} from '@/lib/offline-cache';
import { useToast } from './Toast';

interface OfflineButtonProps {
  equation: Equation;
  size?: 'sm' | 'md';
}

export function OfflineButton({ equation, size = 'sm' }: OfflineButtonProps) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [saved, setSaved] = useState<boolean>(() => isEquationSavedOffline(equation.id));

  useEffect(() => {
    const sync = () => setSaved(isEquationSavedOffline(equation.id));
    sync();
    window.addEventListener(OFFLINE_CHANGE_EVENT, sync);
    return () => window.removeEventListener(OFFLINE_CHANGE_EVENT, sync);
  }, [equation.id]);

  const handleToggle = () => {
    if (saved) {
      removeEquationOffline(equation.id);
      setSaved(false);
      showToast(t.toastRemovedOffline, 'info');
    } else {
      saveEquationOffline(equation);
      void warmServiceWorkerForEquation(equation.id);
      setSaved(true);
      showToast(t.toastSavedOffline, 'success');
    }
  };

  const sizeClass =
    size === 'md'
      ? 'rounded-xl border px-3 py-2 text-sm font-medium'
      : 'rounded-lg border px-2 py-1 text-xs font-medium';

  const colorClass = saved
    ? [
        'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
        'dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
      ].join(' ')
    : [
        'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600',
        'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
        'dark:hover:bg-slate-800 dark:hover:text-indigo-400',
      ].join(' ');

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? t.removeOffline : t.saveOffline}
      title={saved ? t.removeOffline : t.saveOffline}
      data-testid={`offline-btn-${equation.id}`}
      className={`inline-flex items-center gap-1.5 transition ${sizeClass} ${colorClass}`}
    >
      {saved ? (
        <CheckCircle2 className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      ) : (
        <CloudDownload className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      )}
      {size === 'md' && <span>{saved ? t.savedOffline : t.saveOffline}</span>}
    </button>
  );
}
