import siUnitsRaw from '@/data/si-units.json';
import siUnitsI18n from '@/data/si-units-i18n.json';
import type { Locale } from '@/types/equation';

interface SiUnitEntry {
  key: string;
  val: string;
}

type SiUnitsCatalog = Record<string, SiUnitEntry[]>;

export const SI_UNITS: SiUnitsCatalog = siUnitsRaw as SiUnitsCatalog;

export function getQuantities(): string[] {
  const seen = new Set<string>();
  for (const entries of Object.values(SI_UNITS)) {
    for (const item of entries) {
      seen.add(item.key);
    }
  }
  return Array.from(seen);
}

export function getUnitsForQuantity(quantity?: string): string[] {
  const entries = Object.values(SI_UNITS).flat();
  const filtered = quantity ? entries.filter((e) => e.key === quantity) : entries;
  return Array.from(new Set(filtered.map((e) => e.val)));
}

type I18nMap = Record<string, Partial<Record<Locale, string>>>;

export function translateQuantity(quantity: string, locale: Locale): string {
  if (locale === 'en' || !quantity) return quantity;
  return (siUnitsI18n.quantities as I18nMap)[quantity]?.[locale] ?? quantity;
}

export function translateUnit(unit: string, locale: Locale): string {
  if (locale === 'en' || !unit) return unit;
  return (siUnitsI18n.units as I18nMap)[unit]?.[locale] ?? unit;
}
