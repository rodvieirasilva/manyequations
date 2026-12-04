import { useState, type FormEvent } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { LogIn } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/Toast';
import { AuthFormShell } from '@/components/AuthFormShell';

export const Route = createFileRoute('/auth/sign-in')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: SignInPage,
});

function SignInPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { signIn, signInWithGoogle } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
      showToast('Signed in successfully.', 'success');
      void navigate({ to: redirect || '/' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google.', 'success');
      void navigate({ to: redirect || '/' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormShell
      title="Sign In"
      subtitle="Access your equations, create new formulas, and fork community work."
      error={error}
      email={email}
      password={password}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      submitLabel="Sign In"
      submittingLabel="Signing in..."
      submitting={submitting}
      emailTestId="signin-email"
      passwordTestId="signin-password"
      submitTestId="signin-submit"
      icon={<LogIn className="h-4 w-4" />}
      extra={
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            OR
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
          <button
            type="button"
            onClick={handleGoogle}
            disabled={submitting}
            data-testid="signin-google"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Continue with Google
          </button>
        </>
      }
      footer={
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <Link
            to="/auth/forgot-password"
            className="hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            Forgot password?
          </Link>
          <Link to="/auth/sign-up" className="font-medium text-indigo-600 dark:text-indigo-400">
            Create an account
          </Link>
        </div>
      }
    />
  );
}
