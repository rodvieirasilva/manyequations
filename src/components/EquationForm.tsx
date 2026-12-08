import { useMemo, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import type { EquationInput, MathValueType, Variable } from '@/types/equation';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { isValidSlug, toSlug } from '@/lib/slugify';
import { EquationTagsInput } from './EquationTagsInput';
import { EquationVariablesList } from './EquationVariablesList';
import { MathDisplay } from './MathDisplay';
import { MultiLangDescriptionField } from './MultiLangDescriptionField';
import { VariableFormModal } from './VariableFormModal';

interface EquationFormProps {
  mode: 'create' | 'edit' | 'fork';
  initial?: Partial<EquationInput>;
  existingIds?: string[];
  authorUid: string;
  isSubmitting: boolean;
  onSubmit: (data: EquationInput, customId?: string) => Promise<void>;
  onCancel: () => void;
}

export function EquationForm({
  mode,
  initial,
  existingIds = [],
  authorUid,
  isSubmitting,
  onSubmit,
  onCancel,
}: EquationFormProps) {
  const { t } = useLocale();
  const initialName =
    mode === 'fork' && initial?.name ? `${initial.name} (Fork)` : (initial?.name ?? '');
  const [name, setName] = useState(initialName);
  const [customId, setCustomId] = useState(() => (mode === 'edit' ? '' : toSlug(initialName)));
  const [idTouched, setIdTouched] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [mathType, setMathType] = useState<MathValueType>(initial?.mathValue?.type ?? 'stex');
  const [mathText, setMathText] = useState(
    initial?.mathValue?.text ?? '$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$',
  );
  const [description, setDescription] = useState(initial?.description ?? '');
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [variables, setVariables] = useState<Variable[]>(initial?.variables ?? []);

  const [editingVarIdx, setEditingVarIdx] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleSaveVariable = (variable: Variable) => {
    setVariables((prev) => {
      if (editingVarIdx !== null) {
        return prev.map((v, i) => (i === editingVarIdx ? variable : v));
      }
      return [...prev, variable];
    });
    setModalOpen(false);
    setEditingVarIdx(null);
  };

  const idError = useMemo(() => {
    if (mode === 'edit') return '';
    const trimmed = customId.trim();
    if (!trimmed) return '';
    if (!isValidSlug(trimmed)) {
      return 'Use lowercase letters, numbers, and hyphens only (e.g. quadratic-formula).';
    }
    if (existingIds.includes(trimmed)) {
      return `ID "${trimmed}" is already taken.`;
    }
    return '';
  }, [mode, customId, existingIds]);

  const handleNameChange = (nextName: string) => {
    setName(nextName);
    if (mode !== 'edit' && !idTouched) {
      setCustomId(toSlug(resolveLocalizedText(nextName, 'en')));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (idError) return;
    setSubmitError('');
    try {
      await onSubmit(
        {
          name: name.trim(),
          mathValue: { type: mathType, text: mathText },
          description,
          tags: tags.length > 0 ? tags : undefined,
          author_uid: authorUid,
          variables,
        },
        mode === 'edit' ? undefined : customId.trim() || undefined,
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save equation');
    }
  };

  const title =
    mode === 'create'
      ? t.newEquationTitle
      : mode === 'fork'
        ? t.forkEquationTitle
        : t.editEquationTitle;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {submitError}
          </div>
        )}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <label className="block">
            <span className="text-sm font-medium">{t.nameLabel}</span>
            <input
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder={t.namePlaceholder}
              data-testid="eq-name-input"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          {mode !== 'edit' && (
            <label className="block">
              <span className="text-sm font-medium">{t.urlSlugLabel}</span>
              <div className="mt-1 flex items-center rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950">
                <span className="text-xs text-slate-400 select-none mr-1">/equations/</span>
                <input
                  value={customId}
                  onChange={(e) => {
                    setIdTouched(true);
                    setCustomId(e.target.value.toLowerCase());
                  }}
                  placeholder={t.urlSlugPlaceholder}
                  data-testid="eq-id-input"
                  className="w-full bg-transparent py-2.5 font-mono text-sm outline-none"
                />
              </div>
              {idError ? (
                <p
                  className="mt-1 text-xs text-red-600 dark:text-red-400"
                  data-testid="eq-id-error"
                >
                  {idError}
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.urlSlugHint}</p>
              )}
            </label>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t.formulaLabelForm}</span>
              <select
                value={mathType}
                onChange={(e) => setMathType(e.target.value as MathValueType)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="stex">LaTeX (sTeX)</option>
                <option value="html">HTML</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={mathText}
              onChange={(e) => setMathText(e.target.value)}
              placeholder="e.g. $$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$"
              data-testid="eq-math-input"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.formulaHint}</p>
            <div className="flex min-h-16 items-center justify-center rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
              <MathDisplay value={{ type: mathType, text: mathText }} />
            </div>
          </div>

          <MultiLangDescriptionField
            label={t.descriptionMultiLang}
            value={description}
            onChange={setDescription}
            editorTestId="eq-desc-editor"
          />

          <EquationTagsInput tags={tags} onChange={setTags} />
        </div>

        <EquationVariablesList
          variables={variables}
          onAdd={() => {
            setEditingVarIdx(null);
            setModalOpen(true);
          }}
          onEdit={(idx) => {
            setEditingVarIdx(idx);
            setModalOpen(true);
          }}
          onRemove={(idx) => setVariables((prev) => prev.filter((_, i) => i !== idx))}
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={isSubmitting || Boolean(idError)}
            data-testid="eq-submit-btn"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? t.saving : t.saveEquation}
          </button>
        </div>
      </form>

      {modalOpen && (
        <VariableFormModal
          initial={editingVarIdx !== null ? variables[editingVarIdx] : null}
          onSave={handleSaveVariable}
          onClose={() => {
            setModalOpen(false);
            setEditingVarIdx(null);
          }}
        />
      )}
    </div>
  );
}
