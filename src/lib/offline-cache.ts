import type { Equation } from '@/types/equation';

const OFFLINE_MAP_KEY = 'manyequations-offline-equations-v2';
export const OFFLINE_CHANGE_EVENT = 'manyequations-offline-changed';

function readMap(): Record<string, Equation> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(OFFLINE_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, Equation>)
      : {};
  } catch {
    return {};
  }
}

function writeMap(map: Record<string, Equation>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OFFLINE_MAP_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event(OFFLINE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function isEquationSavedOffline(id: string): boolean {
  return Boolean(readMap()[id]);
}

export function getSavedOfflineEquations(): Equation[] {
  return Object.values(readMap());
}

export function getSavedOfflineEquation(id: string): Equation | null {
  return readMap()[id] ?? null;
}

export function saveEquationOffline(equation: Equation): void {
  const map = readMap();
  map[equation.id] = equation;
  writeMap(map);
}

export function removeEquationOffline(id: string): void {
  const map = readMap();
  if (id in map) {
    delete map[id];
    writeMap(map);
  }
}

export async function warmServiceWorkerForEquation(equationId: string): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sw = reg?.active ?? navigator.serviceWorker.controller;
    if (sw) {
      sw.postMessage({ type: 'SAVE_OFFLINE', url: `/equations/${equationId}` });
    }
  } catch {
    // Ignore SW errors in unsupported environments
  }
}
