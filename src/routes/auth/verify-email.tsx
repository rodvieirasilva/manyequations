import { createFileRoute, Link } from '@tanstack/react-router';
import { MailCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLocale } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

export const Route = createFileRoute('/auth/verify-email')({
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { user, resendVerification } = useAuth();
  const { showToast } = useToast();
  const { t } = useLocale();

  const handleResend = async () => {
    await resendVerification();
    showToast(t.toastVerificationResent, 'success');
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Verify Your Email</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          We sent a verification link to{' '}
          <span className="font-medium text-slate-900 dark:text-white">
            {user?.email || 'your email address'}
          </span>
          . Please verify your email before creating or editing equations.
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleResend}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Resend Verification Email
          </button>
          <Link
            to="/auth/sign-in"
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
