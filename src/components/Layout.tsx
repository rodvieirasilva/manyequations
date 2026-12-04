import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { SUPPORTED_LOCALES, useLocale } from '@/lib/i18n';
import { useTheme } from '@/hooks/useTheme';
import {
  APP_VERSION,
  GIT_COMMIT_SHORT,
  formatBuildTime,
  getCommitUrl,
  getReleaseUrl,
} from '@/lib/version';

export function Layout({ children }: { children: ReactNode }) {
  const { user, isLoggedIn, signOut } = useAuth();
  const { locale, setLocale, t } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setUserMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const displayName = user?.displayName || user?.email || 'Account';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              data-testid="nav-home"
              className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              <img src="/favicon.svg" alt="Many Equations logo" className="h-8 w-8 rounded-lg" />
              <span className="text-base sm:text-lg">Many Equations</span>
            </Link>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
              <Link
                to="/"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
              >
                {t.navExplore}
              </Link>
              <Link
                to="/equations/new"
                data-testid="nav-new-equation"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
              >
                <PlusCircle className="h-4 w-4" />
                {t.navNew}
              </Link>
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  data-testid={`locale-${loc.code}`}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                    locale === loc.code
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="theme-toggle"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isLoggedIn ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  data-testid="user-menu-trigger"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="" className="h-5 w-5 rounded-full object-cover" />
                  ) : (
                    <UserIcon className="h-4 w-4 text-indigo-500" />
                  )}
                  <span className="max-w-36 truncate">{displayName}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      Signed in as
                      <div className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {user?.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid="sign-out-btn"
                      onClick={() => {
                        setUserMenuOpen(false);
                        void signOut();
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth/sign-in"
                data-testid="nav-sign-in"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-500"
              >
                <LogIn className="h-4 w-4" />
                {t.navSignIn}
              </Link>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="theme-toggle-mobile"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 dark:border-slate-800 dark:text-slate-300"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              data-testid="mobile-menu-open"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-72 bg-white p-5 shadow-xl dark:bg-slate-900 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-900 dark:text-white">Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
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
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.navExplore}
                </Link>
                <Link
                  to="/equations/new"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                >
                  <PlusCircle className="h-4 w-4" />
                  {t.navNew}
                </Link>
              </nav>
              <div
                role="group"
                aria-label="Language"
                className="mt-4 inline-flex w-full justify-between rounded-lg border border-slate-200 p-1 dark:border-slate-800"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => setLocale(loc.code)}
                    data-testid={`mobile-locale-${loc.code}`}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                      locale === loc.code
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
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
                      setMobileOpen(false);
                      void signOut();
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
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white"
                >
                  <LogIn className="h-4 w-4" />
                  {t.navSignIn}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

      <footer className="border-t border-slate-200/80 bg-white/60 py-5 text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1" data-testid="app-version">
            <a
              href={getReleaseUrl()}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
            >
              v{APP_VERSION}
            </a>
            <span>•</span>
            <a
              href={getCommitUrl()}
              target="_blank"
              rel="noreferrer"
              className="font-mono hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              {GIT_COMMIT_SHORT}
            </a>
            <span>•</span>
            <span>Built {formatBuildTime()}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              AI / llms.txt
            </a>
            <a
              href="https://github.com/rodvieirasilva/manyequations"
              target="_blank"
              rel="noreferrer"
              className="hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
