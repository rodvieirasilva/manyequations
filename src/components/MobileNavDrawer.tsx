import { Link } from '@tanstack/react-router';
import { LogIn, LogOut, PlusCircle, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { InstallAppButton } from './InstallAppButton';
import { LanguageSwitcher } from './LanguageSwitcher';

interface MobileNavDrawerProps {
  open: boolean;
  isLoggedIn: boolean;
  displayName: string;
  onClose: () => void;
  onSignOut: () => void;
}

export function MobileNavDrawer({
  open,
  isLoggedIn,
  displayName,
  onClose,
  onSignOut,
}: MobileNavDrawerProps) {
  const { locale, setLocale, t } = useLocale();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-72 bg-white p-5 shadow-xl dark:bg-slate-900 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <span className="font-semibold text-slate-900 dark:text-white">Menu</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              data-testid="mobile-menu-close"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-4 flex flex-col gap-1">
            <Link
              to="/"
              onClick={onClose}
              className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {t.navExplore}
            </Link>
            <Link
              to="/equations/new"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
            >
              <PlusCircle className="h-4 w-4" />
              {t.navNew}
            </Link>
          </nav>
          <div className="mt-4 space-y-2">
            <LanguageSwitcher
              value={locale}
              onChange={setLocale}
              testIdPrefix="mobile-locale"
              fullWidth
            />
            <InstallAppButton testId="mobile-install-app-btn" fullWidth />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          {isLoggedIn ? (
            <div className="space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {displayName}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignOut();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 dark:border-red-900/50 dark:text-red-400"
              >
                <LogOut className="h-4 w-4" />
                {t.navSignOut}
              </button>
            </div>
          ) : (
            <Link
              to="/auth/sign-in"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white"
            >
              <LogIn className="h-4 w-4" />
              {t.navSignIn}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
