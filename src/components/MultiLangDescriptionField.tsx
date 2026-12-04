import { useLocale } from '@/lib/i18n';
import { RichTextEditor } from './RichTextEditor';

interface MultiLangDescriptionFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  editorTestId?: string;
}

export function MultiLangDescriptionField({
  label,
  value,
  onChange,
  editorTestId,
}: MultiLangDescriptionFieldProps) {
  const { t } = useLocale();

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <RichTextEditor value={value} onChange={onChange} testId={editorTestId} />
      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t.descriptionTagHint}</p>
    </div>
  );
}
