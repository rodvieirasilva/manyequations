import { useMemo } from 'react';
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

export function UnitSelect({ quantity, unit, onQuantityChange, onUnitChange }: UnitSelectProps) {
  const { locale, t } = useLocale();
  const quantities = useMemo(() => getQuantities(), []);
  const units = useMemo(() => getUnitsForQuantity(quantity || undefined), [quantity]);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {t.physicalQuantity}
        </span>
        <select
          value={quantity}
          onChange={(e) => onQuantityChange(e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="">{t.anyQuantity}</option>
          {quantities.map((q) => (
            <option key={q} value={q}>
              {translateQuantity(q, locale)}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.siUnit}</span>
        <input
          list="si-units-datalist"
          value={unit}
          onChange={(e) => onUnitChange(e.target.value)}
          placeholder={t.unitPlaceholder}
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <datalist id="si-units-datalist">
          {units.map((u) => (
            <option key={u} value={u}>
              {translateUnit(u, locale)}
            </option>
          ))}
        </datalist>
      </label>
    </div>
  );
}
