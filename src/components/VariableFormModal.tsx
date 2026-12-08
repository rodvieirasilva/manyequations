import { useMemo, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Axis, MathValueType, Variable } from '@/types/equation';
import { validateFormulaSyntax } from '@/lib/math-eval';
import { useLocale } from '@/lib/i18n';
import { MathDisplay } from './MathDisplay';
import { MultiLangDescriptionField } from './MultiLangDescriptionField';
import { UnitSelect } from './UnitSelect';

interface VariableFormModalProps {
  initial?: Variable | null;
  onSave: (variable: Variable) => void;
  onClose: () => void;
}

export function VariableFormModal({ initial, onSave, onClose }: VariableFormModalProps) {
  const { t } = useLocale();
  const [id, setId] = useState(initial?.id ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [mathType, setMathType] = useState<MathValueType>(initial?.mathValue.type ?? 'stex');
  const [mathText, setMathText] = useState(initial?.mathValue.text ?? '');
  const [toCalc, setToCalc] = useState(initial?.toCalc ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [quantity, setQuantity] = useState(initial?.quantity ?? '');
  const [defaultUnit, setDefaultUnit] = useState(initial?.defaultUnit ?? '');
  const [defaultValue, setDefaultValue] = useState<string>(
    initial?.defaultValue !== undefined ? String(initial.defaultValue) : '1',
  );
  const [defaultAxis, setDefaultAxis] = useState<Axis>(initial?.defaultAxis ?? '');
  const [startDefaultValue, setStartDefaultValue] = useState<string>(
    initial?.startDefaultValue !== undefined ? String(initial.startDefaultValue) : '0',
  );
  const [endDefaultValue, setEndDefaultValue] = useState<string>(
    initial?.endDefaultValue !== undefined ? String(initial.endDefaultValue) : '10',
  );
  const [ticksDefaultValue, setTicksDefaultValue] = useState<string>(
    initial?.ticksDefaultValue !== undefined ? String(initial.ticksDefaultValue) : '10',
  );

  const formulaValidation = useMemo(() => validateFormulaSyntax(toCalc), [toCalc]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !name.trim() || !formulaValidation.valid) return;
    onSave({
      id: id.trim(),
      name: name.trim(),
      mathValue: { type: mathType, text: mathText || id.trim() },
      toCalc: toCalc.trim(),
      description: description || undefined,
      quantity: quantity || undefined,
      defaultUnit: defaultUnit || undefined,
      defaultValue: defaultValue !== '' ? Number(defaultValue) : undefined,
      defaultAxis,
      startDefaultValue: startDefaultValue !== '' ? Number(startDefaultValue) : undefined,
      endDefaultValue: endDefaultValue !== '' ? Number(endDefaultValue) : undefined,
      ticksDefaultValue: ticksDefaultValue !== '' ? Number(ticksDefaultValue) : undefined,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold">
            {initial ? t.editVariableTitle : t.addVariableTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.symbolIdLabel}
              </span>
              <input
                required
                pattern="[a-zA-Z_][a-zA-Z0-9_]*"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder={t.varIdPlaceholder}
                data-testid="var-id-input"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.displayNameLabel}
              </span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.varNamePlaceholder}
                data-testid="var-name-input"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.symbolRepresentation}
              </span>
              <select
                value={mathType}
                onChange={(e) => setMathType(e.target.value as MathValueType)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="stex">LaTeX (sTeX)</option>
                <option value="html">HTML</option>
              </select>
            </div>
            <input
              value={mathText}
              onChange={(e) => setMathText(e.target.value)}
              placeholder="e.g. E_k or \Delta v"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.symbolHint}</p>
            {mathText && (
              <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-950">
                <MathDisplay value={{ type: mathType, text: mathText }} inline />
              </div>
            )}
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.toCalcLabel}
            </span>
            <input
              required
              value={toCalc}
              onChange={(e) => setToCalc(e.target.value)}
              placeholder="e.g. 0.5 * m * v^2"
              data-testid="var-tocalc-input"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{t.toCalcHint}</p>
            {!formulaValidation.valid && toCalc && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {formulaValidation.error}
              </p>
            )}
          </label>

          <UnitSelect
            quantity={quantity}
            unit={defaultUnit}
            onQuantityChange={setQuantity}
            onUnitChange={setDefaultUnit}
          />

          <div className="grid gap-3 sm:grid-cols-5">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.defaultValueLabel}
              </span>
              <input
                type="number"
                step="any"
                value={defaultValue}
                onChange={(e) => setDefaultValue(e.target.value)}
                placeholder="1"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartAxisLabel}
              </span>
              <select
                value={defaultAxis}
                onChange={(e) => setDefaultAxis(e.target.value as Axis)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">{t.axisNone}</option>
                <option value="X">X</option>
                <option value="Y">Y</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartStart}
              </span>
              <input
                type="number"
                step="any"
                value={startDefaultValue}
                onChange={(e) => setStartDefaultValue(e.target.value)}
                placeholder="0"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartEnd}
              </span>
              <input
                type="number"
                step="any"
                value={endDefaultValue}
                onChange={(e) => setEndDefaultValue(e.target.value)}
                placeholder="10"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartTicks}
              </span>
              <input
                type="number"
                min={2}
                max={30}
                value={ticksDefaultValue}
                onChange={(e) => setTicksDefaultValue(e.target.value)}
                placeholder="10"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.varChartRangeHint}</p>

          <MultiLangDescriptionField
            label={t.descriptionMultiLang}
            value={description}
            onChange={setDescription}
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={!formulaValidation.valid}
              data-testid="var-save-btn"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {t.saveVariable}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
