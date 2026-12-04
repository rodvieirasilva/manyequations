import { useEffect, useMemo, useState, type ReactNode } from 'react';
import translationsRaw from '@/data/translations.json';
import {
  LOCALE_STORAGE_KEY,
  LocaleContext,
  getInitialLocale,
  type LocaleContextValue,
} from '@/lib/i18n';
import type { Locale } from '@/types/equation';

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale: setLocaleState,
      t: translationsRaw[locale],
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
