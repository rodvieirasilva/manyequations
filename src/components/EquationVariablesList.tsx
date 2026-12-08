import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Variable } from '@/types/equation';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { translateUnit } from '@/lib/si-units';

interface EquationVariablesListProps {
  variables: Variable[];
  onAdd: () => void;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
}

export function EquationVariablesList({
  variables,
  onAdd,
  onEdit,
  onRemove,
}: EquationVariablesListProps) {
  const { locale, t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {t.variablesHeading} ({variables.length})
        </h2>
        <button
          type="button"
          onClick={onAdd}
          data-testid="add-variable-btn"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
        >
          <Plus className="h-4 w-4" />
          {t.addVariable}
        </button>
      </div>

      {variables.length === 0 ? (
        <p className="text-sm text-slate-500">{t.variablesEmptyHint}</p>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {variables.map((v, idx) => {
            const varName = resolveLocalizedText(v.name, locale);
            return (
              <div key={v.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {v.id}
                    </span>
                    <span className="font-medium">{varName}</span>
                    {v.defaultUnit && (
                      <span className="text-xs text-slate-400">
                        ({translateUnit(v.defaultUnit, locale)})
                      </span>
                    )}
                  </div>
                  <p className="truncate font-mono text-xs text-slate-500">{v.toCalc}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${varName}`}
                    onClick={() => onEdit(idx)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${varName}`}
                    onClick={() => onRemove(idx)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
