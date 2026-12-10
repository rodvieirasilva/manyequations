import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  GitFork,
  LineChart,
  Pencil,
  SlidersHorizontal,
  FileText,
  Trash2,
} from 'lucide-react';
import { useDeleteEquation, useEquation } from '@/hooks/useEquations';
import { useAuth } from '@/hooks/useAuth';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { sanitizeHtml } from '@/lib/sanitize';
import { MathDisplay } from '@/components/MathDisplay';
import { VariableCalculator } from '@/components/VariableCalculator';
import { EquationChart } from '@/components/EquationChart';
import { ShareButton } from '@/components/ShareButton';
import { LikeButton } from '@/components/LikeButton';
import { OfflineButton } from '@/components/OfflineButton';
import { EquationJsonLd } from '@/components/EquationJsonLd';
import { useToast } from '@/components/Toast';
import { registerEquationWebMcpTool } from '@/lib/webmcp';

type DetailTab = 'variables' | 'description' | 'chart';

export const Route = createFileRoute('/equations/$equationId/')({
  validateSearch: (search: Record<string, unknown>) => search,
  component: EquationDetailPage,
});

function EquationDetailPage() {
  const { equationId } = Route.useParams();
  const rawSearch = Route.useSearch();
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();
  const { locale, t } = useLocale();
  const { showToast } = useToast();
  const cleanId = equationId.split('#')[0];

  const { data: equation, isLoading, isError } = useEquation(cleanId);
  const deleteMutation = useDeleteEquation();
  const [activeTab, setActiveTab] = useState<DetailTab>('variables');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const initialValues = useMemo(() => {
    const map: Record<string, number> = {};
    for (const [key, val] of Object.entries(rawSearch)) {
      const num = Number(val);
      if (!Number.isNaN(num) && val !== '' && val !== null && val !== undefined) {
        map[key] = num;
      }
    }
    return map;
  }, [rawSearch]);

  const localizedName = equation ? resolveLocalizedText(equation.name, locale) : '';

  useEffect(() => {
    if (!localizedName) return;
    const prev = document.title;
    document.title = `${localizedName} — Many Equations`;
    return () => {
      document.title = prev;
    };
  }, [localizedName]);

  useEffect(() => {
    if (!equation) return;
    return registerEquationWebMcpTool(equation, locale);
  }, [equation, locale]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (isError || !equation) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-2xl font-bold">{t.equationNotFound}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.equationNotFoundHint}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backToExplore}
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(isLoggedIn && user?.uid && user.uid === equation.author_uid);
  const cleanDescription = sanitizeHtml(resolveLocalizedText(equation.description, locale));

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(equation.id);
    showToast(t.toastEquationDeleted, 'success');
    void navigate({ to: '/' });
  };

  return (
    <div className="space-y-6">
      <EquationJsonLd equation={equation} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.backToExplore}
          </Link>
          <h1
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            data-testid="equation-title"
          >
            {localizedName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LikeButton equation={equation} size="md" />
          <OfflineButton equation={equation} size="md" />
          <ShareButton equation={equation} />

          {isLoggedIn && (
            <Link
              to="/equations/$equationId/edit"
              params={{ equationId: equation.id }}
              search={{ fork: true }}
              data-testid="fork-equation-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <GitFork className="h-4 w-4" />
              {t.fork}
            </Link>
          )}

          {isOwner && (
            <>
              <Link
                to="/equations/$equationId/edit"
                params={{ equationId: equation.id }}
                search={{ fork: undefined }}
                data-testid="edit-equation-btn"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                <Pencil className="h-4 w-4" />
                {t.edit}
              </Link>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                data-testid="delete-equation-btn"
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
                {t.delete}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex min-h-28 items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="w-full text-xl sm:text-2xl">
          <MathDisplay value={equation.mathValue} />
        </div>
      </div>

      {equation.tags && equation.tags.length > 0 && (
        <div className="flex flex-wrap gap-2" data-testid="equation-tags">
          {equation.tags.map((tag) => (
            <Link
              key={tag}
              to="/"
              search={{ q: tag }}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:text-indigo-400"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="-mb-px flex gap-4 overflow-x-auto sm:gap-6" aria-label="Equation sections">
          {(
            [
              { id: 'variables', label: t.tabVariables, icon: SlidersHorizontal },
              { id: 'description', label: t.tabDescription, icon: FileText },
              { id: 'chart', label: t.tabChart, icon: LineChart },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                data-testid={`tab-${id}`}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-medium transition ${
                  active
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : [
                        'border-transparent text-slate-500 hover:text-slate-800',
                        'dark:text-slate-400 dark:hover:text-slate-200',
                      ].join(' ')
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === 'variables' && (
        <div className="space-y-3" data-testid="tab-panel-variables">
          {equation.variables.length > 0 && (
            <p className="text-xs text-slate-600 dark:text-slate-400">{t.solveHint}</p>
          )}
          {equation.variables.length === 0 ? (
            <p className="text-sm text-slate-500">{t.noVariablesDefined}</p>
          ) : (
            equation.variables.map((variable, idx) => (
              <VariableCalculator
                key={variable.id}
                variable={variable}
                siblings={equation.variables.filter((v) => v.id !== variable.id)}
                initialValues={initialValues}
                defaultExpanded={idx === 0}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'description' && (
        <div
          data-testid="tab-panel-description"
          className="prose-content rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          dangerouslySetInnerHTML={{
            __html: cleanDescription || `<p>${t.noDescriptionProvided}</p>`,
          }}
        />
      )}

      {activeTab === 'chart' && (
        <div data-testid="tab-panel-chart">
          <EquationChart equation={equation} />
        </div>
      )}

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">{t.deleteEquationTitle}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {t.deleteEquationConfirm} <strong>{localizedName}</strong>
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleteMutation.isPending}
                data-testid="confirm-delete-btn"
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
              >
                {deleteMutation.isPending ? t.deleting : t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
