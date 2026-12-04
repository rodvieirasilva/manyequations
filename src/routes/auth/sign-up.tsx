import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { UserPlus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthForm } from '@/hooks/useAuthForm';
import { useLocale } from '@/lib/i18n';
import { useToast } from '@/components/Toast';
import { AuthFormShell } from '@/components/AuthFormShell';

export const Route = createFileRoute('/auth/sign-up')({
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const { t } = useLocale();
  const { email, setEmail, password, setPassword, submitting, error, handleSubmit } = useAuthForm();

  const onSubmit = handleSubmit(async () => {
    await signUp(email, password);
    showToast(t.toastVerificationSent, 'success');
    void navigate({ to: '/auth/verify-email' });
  }, 'Sign-up failed');

  return (
    <AuthFormShell
      title="Create Account"
      subtitle="Join Many Equations to author, edit, and fork equations."
      error={error}
      email={email}
      password={password}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={onSubmit}
      submitLabel="Sign Up"
      submittingLabel="Creating account..."
      submitting={submitting}
      minPasswordLength={6}
      icon={<UserPlus className="h-4 w-4" />}
      footer={
        <p className="text-center text-xs text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/auth/sign-in" className="font-medium text-indigo-600 dark:text-indigo-400">
            Sign in
          </Link>
        </p>
      }
    />
  );
}
