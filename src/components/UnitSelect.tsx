import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import {
  getQuantities,
  getUnitsForQuantity,
  translateQuantity,
  translateUnit,
} from '@/lib/si-units';

interface UnitSelectProps {
  quantity: string;
  unit: string;
  onQuantityChange: (q: string) => void;
  onUnitChange: (u: string) => void;
}

interface SearchOption {
  value: string;
  label: string;
}

interface SearchableComboProps {
  label: string;
  value: string;
  placeholder: string;
  options: SearchOption[];
  testId: string;
  onChange: (val: string) => void;
}

function SearchableCombo({
  label,
  value,
  placeholder,
  options,
  testId,
  onChange,
}: SearchableComboProps) {
  const [open, setOpen] = useState(false);
  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return options.slice(0, 20);
    return options
      .filter((o) => o.value.toLowerCase().includes(q) || o.label.toLowerCase().includes(q))
      .slice(0, 20);
  }, [options, value]);

  return (
    <div className="relative">
      <label className="block">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
        <div className="relative mt-1">
          <input
            type="text"
            value={value}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
            }}
            placeholder={placeholder}
            data-testid={testId}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 pr-8 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
          {value && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange('');
              }}
              aria-label={`Clear ${label}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </label>

      {open && filtered.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          {filtered.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                role="option"
                aria-selected={opt.value === value}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(opt.value);
                  setOpen(false);
                }}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">{opt.label}</span>
                {opt.label !== opt.value && (
                  <span className="ml-2 shrink-0 text-[11px] text-slate-400">{opt.value}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function UnitSelect({ quantity, unit, onQuantityChange, onUnitChange }: UnitSelectProps) {
  const { locale, t } = useLocale();
  const quantityOptions = useMemo(
    () => getQuantities().map((q) => ({ value: q, label: translateQuantity(q, locale) })),
    [locale],
  );
  const unitOptions = useMemo(
    () =>
      getUnitsForQuantity(quantity || undefined).map((u) => ({
        value: u,
        label: translateUnit(u, locale),
      })),
    [quantity, locale],
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <SearchableCombo
        label={t.physicalQuantity}
        value={quantity}
        placeholder={t.anyQuantity}
        options={quantityOptions}
        testId="unit-quantity-input"
        onChange={onQuantityChange}
      />
      <SearchableCombo
        label={t.siUnit}
        value={unit}
        placeholder={t.unitPlaceholder}
        options={unitOptions}
        testId="unit-value-input"
        onChange={onUnitChange}
      />
    </div>
  );
}
