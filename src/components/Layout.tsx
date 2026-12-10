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
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLocale } from '@/lib/i18n';
import { InstallAppButton } from './InstallAppButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNavDrawer } from './MobileNavDrawer';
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
            <InstallAppButton testId="install-app-btn" />
            <LanguageSwitcher value={locale} onChange={setLocale} testIdPrefix="locale" />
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

      <MobileNavDrawer
        open={mobileOpen}
        isLoggedIn={isLoggedIn}
        displayName={displayName}
        onClose={() => setMobileOpen(false)}
        onSignOut={() => void signOut()}
      />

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
