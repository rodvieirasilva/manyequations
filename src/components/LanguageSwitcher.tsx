import { SUPPORTED_LOCALES } from '@/lib/i18n';
import type { Locale } from '@/types/equation';

interface LanguageSwitcherProps {
  value: Locale;
  onChange: (locale: Locale) => void;
  testIdPrefix?: string;
  fullWidth?: boolean;
  hasContent?: (locale: Locale) => boolean;
}

export function LanguageSwitcher({
  value,
  onChange,
  testIdPrefix = 'locale',
  fullWidth = false,
  hasContent,
}: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700 ${
        fullWidth ? 'w-full justify-between p-1' : ''
      }`}
    >
      {SUPPORTED_LOCALES.map((loc) => {
        const active = value === loc.code;
        const dotted = hasContent?.(loc.code) ?? false;
        return (
          <button
            key={loc.code}
            type="button"
            onClick={() => onChange(loc.code)}
            aria-pressed={active}
            data-testid={`${testIdPrefix}-${loc.code}`}
            className={`inline-flex items-center justify-center gap-1 rounded-md px-2 text-xs font-medium transition ${
              fullWidth ? 'flex-1 py-1.5' : 'py-1'
            } ${
              active
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <span>{loc.label}</span>
            {dotted && (
              <span
                className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-emerald-500'}`}
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
