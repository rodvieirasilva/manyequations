import { useMemo, useState } from 'react';
import { parseLocalizedText, serializeLocalizedText } from '@/lib/i18n';
import type { Locale } from '@/types/equation';
import { LanguageSwitcher } from './LanguageSwitcher';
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
        <LanguageSwitcher
          value={activeLocale}
          onChange={setActiveLocale}
          testIdPrefix={testIdPrefix}
          hasContent={(code) => Boolean(map[code]?.trim())}
        />
      </div>
      <RichTextEditor
        value={map[activeLocale] ?? ''}
        onChange={(html) => onChange(serializeLocalizedText({ ...map, [activeLocale]: html }))}
        testId={editorTestId}
      />
    </div>
  );
}
