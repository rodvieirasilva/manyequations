import { useMemo, useState } from 'react';
import { Calculator, ChevronDown } from 'lucide-react';
import type { Variable } from '@/types/equation';
import { evaluateFormula } from '@/lib/math-eval';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { translateUnit } from '@/lib/si-units';
import { sanitizeHtml } from '@/lib/sanitize';
import { MathDisplay } from './MathDisplay';

interface VariableCalculatorProps {
  variable: Variable;
  siblings: Variable[];
  initialValues?: Record<string, number>;
  defaultExpanded?: boolean;
}

export function VariableCalculator({
  variable,
  siblings,
  initialValues = {},
  defaultExpanded = false,
}: VariableCalculatorProps) {
  const { locale, t } = useLocale();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const s of siblings) {
      const override = initialValues[s.id];
      const val = override !== undefined ? override : (s.defaultValue ?? 0);
      init[s.id] = String(val);
    }
    return init;
  });

  const hasFormula = Boolean(variable.toCalc.trim());
  const computed = (() => {
    if (!hasFormula) {
      return { value: null, error: undefined };
    }
    const scope: Record<string, number> = {};
    for (const s of siblings) {
      const parsed = Number(values[s.id]);
      if (Number.isNaN(parsed)) {
        return { value: null, error: `Invalid number for "${s.name}"` };
      }
      scope[s.id] = parsed;
    }
    return evaluateFormula(variable.toCalc, scope);
  })();

  const cleanDesc = useMemo(() => {
    const resolved = resolveLocalizedText(variable.description, locale);
    return resolved ? sanitizeHtml(resolved) : '';
  }, [variable.description, locale]);

  return (
    <div
      data-testid={`variable-calc-${variable.id}`}
      className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        data-testid={`variable-toggle-${variable.id}`}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-indigo-50 px-2.5 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <MathDisplay value={variable.mathValue} inline />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-900 dark:text-white">
                {resolveLocalizedText(variable.name, locale)}
              </span>
              {variable.defaultUnit && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {translateUnit(variable.defaultUnit, locale)}
                </span>
              )}
            </div>
            <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
              {hasFormula
                ? `${variable.id} = ${variable.toCalc}`
                : `${variable.id} (${t.inputParameter})`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {computed.value !== null && (
            <span
              data-testid={`variable-result-badge-${variable.id}`}
              className="hidden sm:inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-sm font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {Number(computed.value.toPrecision(6))}
            </span>
          )}
          <ChevronDown
            className={`h-5 w-5 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 px-5 py-4 space-y-4 dark:border-slate-800">
          {cleanDesc && (
            <div
              className="prose-content text-sm text-slate-600 dark:text-slate-300"
              dangerouslySetInnerHTML={{ __html: cleanDesc }}
            />
          )}

          {siblings.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {siblings.map((s) => (
                <label key={s.id} className="block">
                  <span className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>
                      {resolveLocalizedText(s.name, locale)} (
                      <code className="font-mono">{s.id}</code>)
                    </span>
                    {s.defaultUnit && (
                      <span className="text-slate-400">{translateUnit(s.defaultUnit, locale)}</span>
                    )}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={values[s.id] ?? '0'}
                    onChange={(e) => setValues((prev) => ({ ...prev, [s.id]: e.target.value }))}
                    data-testid={`calc-input-${variable.id}-${s.id}`}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Calculator className="h-4 w-4 text-indigo-500" />
              <span>
                {hasFormula
                  ? `${t.resultLabel} (${variable.id}):`
                  : `${t.parameterLabel} (${variable.id})`}
              </span>
            </div>
            {!hasFormula ? (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.inputOnlyVariable} {variable.defaultValue ?? 0})
              </span>
            ) : computed.error ? (
              <span
                data-testid={`calc-error-${variable.id}`}
                className="text-sm font-medium text-red-600 dark:text-red-400"
              >
                {computed.error}
              </span>
            ) : (
              <span
                data-testid={`calc-result-${variable.id}`}
                className="font-mono text-lg font-bold text-indigo-600 dark:text-indigo-400"
              >
                {computed.value !== null ? Number(computed.value.toPrecision(8)) : '-'}{' '}
                {variable.defaultUnit && (
                  <span className="text-xs font-normal text-slate-600 dark:text-slate-400">
                    {translateUnit(variable.defaultUnit, locale)}
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
