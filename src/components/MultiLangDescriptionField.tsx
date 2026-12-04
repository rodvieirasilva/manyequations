import { useMemo, useState } from 'react';
import { SUPPORTED_LOCALES, parseLocalizedText, serializeLocalizedText } from '@/lib/i18n';
import type { Locale } from '@/types/equation';
import { RichTextEditor } from './RichTextEditor';

interface MultiLangDescriptionFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  testIdPrefix?: string;
  editorTestId?: string;
}

export function MultiLangDescriptionField({
  label,
  value,
  onChange,
  testIdPrefix = 'desc-lang',
  editorTestId,
}: MultiLangDescriptionFieldProps) {
  const [activeLocale, setActiveLocale] = useState<Locale>('en');
  const map = useMemo(() => parseLocalizedText(value), [value]);

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
          {SUPPORTED_LOCALES.map((loc) => {
            const hasContent = Boolean(map[loc.code]?.trim());
            return (
              <button
                key={loc.code}
                type="button"
                onClick={() => setActiveLocale(loc.code)}
                aria-pressed={activeLocale === loc.code}
                data-testid={`${testIdPrefix}-${loc.code}`}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
                  activeLocale === loc.code
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <span>{loc.label}</span>
                {hasContent && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      activeLocale === loc.code ? 'bg-white' : 'bg-emerald-500'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
      <RichTextEditor
        value={map[activeLocale] ?? ''}
        onChange={(html) => onChange(serializeLocalizedText({ ...map, [activeLocale]: html }))}
        testId={editorTestId}
      />
    </div>
  );
}
