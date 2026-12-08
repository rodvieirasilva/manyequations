import { useState } from 'react';
import { X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';

interface EquationTagsInputProps {
  tags: string[];
  onChange: (next: string[]) => void;
}

export function EquationTagsInput({ tags, onChange }: EquationTagsInputProps) {
  const { t } = useLocale();
  const [draft, setDraft] = useState('');

  const handleAdd = (raw: string) => {
    const normalized = raw.trim().toLowerCase().replace(/,+$/, '').trim();
    if (normalized && !tags.includes(normalized)) {
      onChange([...tags, normalized]);
    }
    setDraft('');
  };

  return (
    <div>
      <span className="text-sm font-medium">{t.tagsLabel}</span>
      <div className="mt-1.5 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              handleAdd(draft);
            }
          }}
          placeholder={t.tagsPlaceholder}
          data-testid="eq-tags-input"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="button"
          onClick={() => handleAdd(draft)}
          data-testid="eq-tag-add-btn"
          className="shrink-0 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {t.addTag}
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.tagsHint}</p>
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              #{tag}
              <button
                type="button"
                onClick={() => onChange(tags.filter((item) => item !== tag))}
                aria-label={`Remove tag ${tag}`}
                data-testid={`eq-tag-remove-${tag}`}
                className="rounded-full p-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
