import siUnitsRaw from '@/data/si-units.json';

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
