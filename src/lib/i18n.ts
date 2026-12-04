import { createContext, useContext } from 'react';
import translationsRaw from '@/data/translations.json';
import type { Locale, LocalizedTextMap } from '@/types/equation';

export const SUPPORTED_LOCALES: Array<{ code: Locale; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'pt-BR', label: 'PT-BR' },
  { code: 'es', label: 'ES' },
];

type TranslationDict = (typeof translationsRaw)['en'];

export const LOCALE_STORAGE_KEY = 'manyequations-locale';

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDict;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);

export function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored === 'en' || stored === 'pt-BR' || stored === 'es') return stored;
  const nav = window.navigator.language?.toLowerCase() ?? '';
  if (nav.startsWith('pt')) return 'pt-BR';
  if (nav.startsWith('es')) return 'es';
  return 'en';
}

const LANG_TAG_RE = /<!--\s*lang:([a-zA-Z-]+)\s*-->([\s\S]*?)<!--\s*\/lang\s*-->/g;

export function parseLocalizedText(raw: string | undefined): LocalizedTextMap {
  if (!raw?.trim()) return {};
  const map: LocalizedTextMap = {};
  let found = false;
  for (const match of raw.matchAll(LANG_TAG_RE)) {
    found = true;
    const code = match[1] as Locale;
    const text = match[2]?.trim() ?? '';
    if (text) {
      map[code] = text;
    }
  }
  if (!found) {
    map.en = raw;
  }
  return map;
}

export function serializeLocalizedText(map: LocalizedTextMap): string {
  const entries = SUPPORTED_LOCALES.map(
    (loc) => [loc.code, map[loc.code]?.trim() ?? ''] as const,
  ).filter(([, text]) => Boolean(text));
  if (entries.length === 0) return '';
  if (entries.length === 1 && entries[0][0] === 'en') {
    return entries[0][1];
  }
  return entries.map(([code, text]) => `<!-- lang:${code} -->${text}<!-- /lang -->`).join('\n');
}

export function resolveLocalizedText(raw: string | undefined, locale: Locale): string {
  const map = parseLocalizedText(raw);
  const direct = map[locale]?.trim();
  if (direct) return direct;
  const enFallback = map.en?.trim();
  if (enFallback) return enFallback;
  for (const candidate of Object.values(map)) {
    if (candidate?.trim()) return candidate;
  }
  return '';
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider');
  }
  return ctx;
}
