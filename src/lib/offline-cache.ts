import type { Equation } from '@/types/equation';

const OFFLINE_EQUATIONS_KEY = 'manyequations-offline-equations';
const OFFLINE_SAVED_AT_KEY = 'manyequations-offline-saved-at';

export interface OfflineStatus {
  savedAt: string | null;
  count: number;
}

export function writeOfflineEquations(equations: Equation[]): OfflineStatus {
  const savedAt = new Date().toISOString();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(OFFLINE_EQUATIONS_KEY, JSON.stringify(equations));
      window.localStorage.setItem(OFFLINE_SAVED_AT_KEY, savedAt);
    } catch {
      // Ignore storage quota errors
    }
  }
  return { savedAt, count: equations.length };
}

export function readOfflineEquations(): Equation[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(OFFLINE_EQUATIONS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Equation[]) : null;
  } catch {
    return null;
  }
}

export function getOfflineStatus(): OfflineStatus {
  if (typeof window === 'undefined') return { savedAt: null, count: 0 };
  const savedAt = window.localStorage.getItem(OFFLINE_SAVED_AT_KEY);
  const cached = readOfflineEquations();
  return { savedAt, count: cached?.length ?? 0 };
}

export async function warmServiceWorkerCache(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sw = reg?.active ?? navigator.serviceWorker.controller;
    if (sw) {
      sw.postMessage({ type: 'SAVE_OFFLINE' });
    }
  } catch {
    // Ignore SW errors in unsupported environments
  }
}
