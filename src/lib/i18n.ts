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
  const nav = (window.navigator.language || window.navigator.languages?.[0] || '').toLowerCase();
  if (nav.startsWith('pt')) return 'pt-BR';
  if (nav.startsWith('es')) return 'es';
  return 'en';
}

const LANG_TAG_RE =
  /<!--\s*lang:([a-zA-Z-]+)\s*-->([\s\S]*?)<!--\s*\/lang\s*-->|\[lang(?:=|:)([a-zA-Z-]+)\]([\s\S]*?)\[\/lang\]/g;

export function parseLocalizedText(raw: string | undefined): LocalizedTextMap {
  if (!raw?.trim()) return {};
  const map: LocalizedTextMap = {};
  let found = false;
  for (const match of raw.matchAll(LANG_TAG_RE)) {
    found = true;
    const code = (match[1] ?? match[3] ?? '').trim();
    const text = (match[2] ?? match[4] ?? '').trim();
    if (code && text) {
      map[code] = text;
    }
  }
  if (!found) {
    map.en = raw;
  }
  return map;
}

export function resolveLocalizedText(raw: string | undefined, locale: Locale): string {
  const map = parseLocalizedText(raw);
  const direct = map[locale]?.trim();
  if (direct) return direct;
  const base = locale.split('-')[0]?.toLowerCase();
  if (base) {
    for (const [code, val] of Object.entries(map)) {
      if (code.toLowerCase() === base || code.toLowerCase().startsWith(`${base}-`)) {
        if (val?.trim()) return val;
      }
    }
  }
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
