import { useEffect, useState } from 'react';
import { CheckCircle2, CloudDownload, WifiOff } from 'lucide-react';
import { listEquations } from '@/lib/equations';
import { useLocale } from '@/lib/i18n';
import {
  getOfflineStatus,
  warmServiceWorkerCache,
  writeOfflineEquations,
} from '@/lib/offline-cache';
import { useToast } from './Toast';

interface OfflineButtonProps {
  testId?: string;
  fullWidth?: boolean;
}

export function OfflineButton({
  testId = 'save-offline-btn',
  fullWidth = false,
}: OfflineButtonProps) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [savedCount, setSavedCount] = useState<number>(() => getOfflineStatus().count);
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleSaveOffline = async () => {
    setSaving(true);
    try {
      const list = await listEquations();
      const status = writeOfflineEquations(list);
      await warmServiceWorkerCache();
      setSavedCount(status.count);
      showToast(`${t.toastSavedOffline} (${status.count})`, 'success');
    } finally {
      setSaving(false);
    }
  };

  const label = !online
    ? t.savedOffline
    : saving
      ? t.savingOffline
      : savedCount > 0
        ? t.savedOffline
        : t.saveOffline;

  const colorClass = !online
    ? [
        'border-amber-200 bg-amber-50 text-amber-700',
        'dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
      ].join(' ')
    : savedCount > 0
      ? [
          'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
          'dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
        ].join(' ')
      : [
          'border-slate-200 bg-white text-slate-600 hover:bg-slate-100',
          'dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
        ].join(' ');

  return (
    <button
      type="button"
      onClick={() => void handleSaveOffline()}
      disabled={saving}
      data-testid={testId}
      title={online ? t.saveOffline : t.offlineModeBanner}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-60 ${
        fullWidth ? 'w-full py-2' : ''
      } ${colorClass}`}
    >
      {!online ? (
        <WifiOff className="h-3.5 w-3.5" />
      ) : savedCount > 0 ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <CloudDownload className="h-3.5 w-3.5" />
      )}
      <span>{label}</span>
    </button>
  );
}
