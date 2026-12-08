import { useEffect, useMemo, useRef, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import Fuse from 'fuse.js';
import { CloudDownload, Heart, PlusCircle, Search, Sparkles, X } from 'lucide-react';
import { useEquationsList } from '@/hooks/useEquations';
import { useAuth } from '@/hooks/useAuth';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { getSavedOfflineEquations, OFFLINE_CHANGE_EVENT } from '@/lib/offline-cache';
import { stripHtml } from '@/lib/sanitize';
import { EquationCard } from '@/components/EquationCard';
import type { Equation } from '@/types/equation';

const EMPTY_EQUATIONS: Equation[] = [];

interface HomeSearch {
  q?: string;
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearch => ({
    q: typeof search.q === 'string' ? search.q : undefined,
  }),
  component: HomePage,
});

function HomePage() {
  const { q = '' } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { user, isLoggedIn } = useAuth();
  const { locale, t } = useLocale();
  const { data: equationsData, isLoading, isError } = useEquationsList();
  const equations = equationsData ?? EMPTY_EQUATIONS;
  const [scope, setScope] = useState<'all' | 'favorites' | 'offline' | 'mine'>('all');
  const [offlineIds, setOfflineIds] = useState<string[]>(() =>
    getSavedOfflineEquations().map((e) => e.id),
  );
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncOffline = () => setOfflineIds(getSavedOfflineEquations().map((e) => e.id));
    window.addEventListener(OFFLINE_CHANGE_EVENT, syncOffline);
    return () => window.removeEventListener(OFFLINE_CHANGE_EVENT, syncOffline);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === '/' && document.activeElement?.tagName !== 'INPUT') ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const favoritesCount = useMemo(() => {
    if (!user?.uid) return 0;
    return equations.filter((eq) => eq.likedBy?.includes(user.uid)).length;
  }, [equations, user]);

  const scopedEquations = useMemo(() => {
    if (scope === 'offline') {
      return equations.filter((eq) => offlineIds.includes(eq.id));
    }
    if (!user?.uid || scope === 'all') return equations;
    if (scope === 'favorites') {
      return equations.filter((eq) => eq.likedBy?.includes(user.uid));
    }
    return equations.filter((eq) => eq.author_uid === user.uid);
  }, [equations, scope, user, offlineIds]);

  const fuse = useMemo(() => {
    const searchable = scopedEquations.map((eq) => ({
      eq,
      name: resolveLocalizedText(eq.name, locale),
      description: stripHtml(resolveLocalizedText(eq.description, locale)),
      tags: (eq.tags ?? []).join(' '),
      formula: eq.mathValue.text,
      variables: eq.variables
        .map((v) => `${v.id} ${resolveLocalizedText(v.name, locale)}`)
        .join(' '),
    }));
    return new Fuse(searchable, {
      keys: [
        { name: 'name', weight: 0.4 },
        { name: 'variables', weight: 0.25 },
        { name: 'tags', weight: 0.15 },
        { name: 'description', weight: 0.1 },
        { name: 'formula', weight: 0.1 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
    });
  }, [scopedEquations, locale]);

  const filteredEquations = useMemo(() => {
    const query = q.trim();
    if (!query) return scopedEquations;
    return fuse.search(query).map((r) => r.item.eq);
  }, [q, scopedEquations, fuse]);

  const setSearchQuery = (nextQ: string) => {
    void navigate({
      search: nextQ ? { q: nextQ } : {},
      replace: true,
    });
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-6 sm:p-10 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950/30">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t.heroBadge}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.heroTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            {t.heroSubtitle}
          </p>

          <div className="mt-6 relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="search"
              value={q}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label="Search equations"
              data-testid="home-search-input"
              className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-12 pr-12 text-base text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            {q && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                data-testid="home-search-clear"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            className="mt-4 flex flex-wrap items-center justify-center gap-2"
            data-testid="search-chips"
          >
            {t.searchChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setSearchQuery(chip)}
                className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:text-indigo-400"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="equations-count">
          {t.showing}{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            {filteredEquations.length}
          </span>{' '}
          {filteredEquations.length === 1 ? t.equationSingular : t.equationPlural}
        </p>

        {(isLoggedIn || offlineIds.length > 0 || scope === 'offline') && (
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setScope('all')}
              data-testid="filter-all-equations"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                scope === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.allEquations}
            </button>
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setScope('favorites')}
                data-testid="filter-favorites"
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  scope === 'favorites'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Heart className={`h-3 w-3 ${scope === 'favorites' ? 'fill-current' : ''}`} />
                {t.favorites} ({favoritesCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setScope('offline')}
              data-testid="filter-offline"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                scope === 'offline'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <CloudDownload className="h-3 w-3" />
              {t.offlineTab} ({offlineIds.length})
            </button>
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setScope('mine')}
                data-testid="filter-my-equations"
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  scope === 'mine'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {t.myEquations}
              </button>
            )}
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          Failed to load equations. Check your Firebase configuration or network connection.
        </div>
      ) : filteredEquations.length === 0 ? (
        <div
          data-testid="empty-equations"
          className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-12 text-center dark:border-slate-700 dark:bg-slate-900/40"
        >
          <p className="text-base font-medium text-slate-900 dark:text-white">
            {scope === 'favorites' && !q.trim() ? t.noFavoritesFound : t.noEquationsFound}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {scope === 'favorites' && !q.trim() ? t.noFavoritesHint : t.noEquationsHint}
          </p>
          <Link
            to="/equations/new"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            <PlusCircle className="h-4 w-4" />
            {t.navNew}
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="equations-grid">
          {filteredEquations.map((eq) => (
            <EquationCard key={eq.id} equation={eq} />
          ))}
        </div>
      )}
    </div>
  );
}
