import type { FormEvent, ReactNode } from 'react';
import { useLocale } from '@/lib/i18n';

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  error?: string;
  email: string;
  password: string;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  submitLabel: string;
  submittingLabel: string;
  submitting: boolean;
  emailTestId?: string;
  passwordTestId?: string;
  submitTestId?: string;
  minPasswordLength?: number;
  icon: ReactNode;
  footer: ReactNode;
  extra?: ReactNode;
}

export function AuthFormShell({
  title,
  subtitle,
  error,
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  submitLabel,
  submittingLabel,
  submitting,
  emailTestId,
  passwordTestId,
  submitTestId,
  minPasswordLength,
  icon,
  footer,
  extra,
}: AuthFormShellProps) {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium">
              {t.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              data-testid={emailTestId}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium">
              {t.passwordLabel}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={minPasswordLength}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              data-testid={passwordTestId}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid={submitTestId}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {icon}
            {submitting ? submittingLabel : submitLabel}
          </button>
        </form>

        {extra}

        <div className="mt-6">{footer}</div>
      </div>
    </div>
  );
}
