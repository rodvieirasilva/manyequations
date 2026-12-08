import { createFileRoute, Navigate, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/hooks/useAuth';
import { useLocale } from '@/lib/i18n';
import { useCreateEquation, useEquationsList } from '@/hooks/useEquations';
import { EquationForm } from '@/components/EquationForm';
import { useToast } from '@/components/Toast';
import type { EquationInput } from '@/types/equation';

export const Route = createFileRoute('/equations/new')({
  component: NewEquationPage,
});

function NewEquationPage() {
  const { user, isLoggedIn, loading } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useLocale();
  const { data: equations } = useEquationsList();
  const createMutation = useCreateEquation();

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">{t.loading}</div>;
  }

  if (!isLoggedIn || !user) {
    return <Navigate to="/auth/sign-in" search={{ redirect: '/equations/new' }} />;
  }

  const handleSubmit = async (data: EquationInput, customId?: string) => {
    const created = await createMutation.mutateAsync({ input: data, customId });
    showToast(t.toastEquationCreated, 'success');
    void navigate({ to: '/equations/$equationId', params: { equationId: created.id } });
  };

  return (
    <EquationForm
      mode="create"
      existingIds={(equations ?? []).map((eq) => eq.id)}
      authorUid={user.uid}
      isSubmitting={createMutation.isPending}
      onSubmit={handleSubmit}
      onCancel={() => void navigate({ to: '/' })}
    />
  );
}
