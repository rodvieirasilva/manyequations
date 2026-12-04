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

export function resolveLocalizedText(
  fallback: string,
  map: LocalizedTextMap | undefined,
  locale: Locale,
): string {
  const direct = map?.[locale]?.trim();
  if (direct) return direct;
  if (fallback?.trim()) return fallback;
  if (map) {
    for (const candidate of Object.values(map)) {
      if (candidate?.trim()) return candidate;
    }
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
