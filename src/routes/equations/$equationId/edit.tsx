import { createFileRoute, Navigate, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/hooks/useAuth';
import { useLocale } from '@/lib/i18n';
import {
  useCreateEquation,
  useEquation,
  useEquationsList,
  useUpdateEquation,
} from '@/hooks/useEquations';
import { EquationForm } from '@/components/EquationForm';
import { useToast } from '@/components/Toast';
import type { EquationInput } from '@/types/equation';

export const Route = createFileRoute('/equations/$equationId/edit')({
  validateSearch: (search: Record<string, unknown>): { fork?: boolean } => ({
    fork: search.fork === true || search.fork === 'true' ? true : undefined,
  }),
  component: EditEquationPage,
});

function EditEquationPage() {
  const { equationId } = Route.useParams();
  const { fork } = Route.useSearch();
  const navigate = useNavigate();
  const { user, isLoggedIn, loading } = useAuth();
  const { showToast } = useToast();
  const { t } = useLocale();
  const { data: equation, isLoading } = useEquation(equationId);
  const { data: equations } = useEquationsList();
  const updateMutation = useUpdateEquation(equationId);
  const createMutation = useCreateEquation();

  if (loading || isLoading) {
    return <div className="py-12 text-center text-sm text-slate-500">{t.loading}</div>;
  }

  if (!isLoggedIn || !user) {
    return (
      <Navigate
        to="/auth/sign-in"
        search={{ redirect: `/equations/${equationId}/edit${fork ? '?fork=true' : ''}` }}
      />
    );
  }

  if (!equation) {
    return <Navigate to="/" />;
  }

  const isFork = Boolean(fork) || equation.author_uid !== user.uid;

  const handleSubmit = async (data: EquationInput, customId?: string) => {
    if (isFork) {
      const created = await createMutation.mutateAsync({ input: data, customId });
      showToast(t.toastEquationForked, 'success');
      void navigate({ to: '/equations/$equationId', params: { equationId: created.id } });
    } else {
      await updateMutation.mutateAsync(data);
      showToast(t.toastEquationUpdated, 'success');
      void navigate({ to: '/equations/$equationId', params: { equationId } });
    }
  };

  return (
    <EquationForm
      mode={isFork ? 'fork' : 'edit'}
      initial={equation}
      existingIds={(equations ?? []).map((eq) => eq.id)}
      authorUid={user.uid}
      isSubmitting={isFork ? createMutation.isPending : updateMutation.isPending}
      onSubmit={handleSubmit}
      onCancel={() => void navigate({ to: '/equations/$equationId', params: { equationId } })}
    />
  );
}
