import { Link } from '@tanstack/react-router';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import type { Equation } from '@/types/equation';
import { stripHtml } from '@/lib/sanitize';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { MathDisplay } from './MathDisplay';
import { LikeButton } from './LikeButton';
import { OfflineButton } from './OfflineButton';

interface EquationCardProps {
  equation: Equation;
}

export function EquationCard({ equation }: EquationCardProps) {
  const { locale, t } = useLocale();
  const title = resolveLocalizedText(equation.name, locale);
  const summary = stripHtml(resolveLocalizedText(equation.description, locale));

  return (
    <article
      data-testid={`equation-card-${equation.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-indigo-500/60"
    >
      <Link
        to="/equations/$equationId"
        params={{ equationId: equation.id }}
        className="block flex-1 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
            {title}
          </h2>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500 mt-1" />
        </div>

        <div className="my-4 flex min-h-16 items-center justify-center rounded-xl bg-slate-50 px-3 py-2 text-slate-900 dark:bg-slate-950/70 dark:text-slate-100">
          <MathDisplay value={equation.mathValue} />
        </div>

        {summary && (
          <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{summary}</p>
        )}

        {equation.tags && equation.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {equation.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </Link>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {equation.variables.length}{' '}
          {equation.variables.length === 1 ? t.variableSingular : t.variablePlural}
        </span>
        <div className="flex items-center gap-1.5">
          <OfflineButton equation={equation} size="sm" />
          <LikeButton equation={equation} size="sm" />
          <Link
            to="/equations/$equationId"
            params={{ equationId: equation.id }}
            className="ml-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {t.computeAndPlot}
          </Link>
        </div>
      </div>
    </article>
  );
}
