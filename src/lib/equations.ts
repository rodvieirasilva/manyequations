import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import demoEquationsRaw from '@/data/demo-equations.json';
import type { Axis, Equation, EquationInput, MathValueType, Variable } from '@/types/equation';
import { db, isFirebaseConfigured } from './firebase';
import { readOfflineEquations, writeOfflineEquations } from './offline-cache';

const COLLECTION_NAME = 'equations';

const demoStore: Equation[] = (demoEquationsRaw as Equation[]).map((eq) => ({
  ...eq,
  variables: eq.variables.map((v) => ({ ...v })),
}));

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

function normalizeAxis(val: unknown): Axis {
  if (val === 'X' || val === 'Y') return val;
  return '';
}

function normalizeMathValue(raw: unknown): { type: MathValueType; text: string } {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const type: MathValueType = obj.type === 'html' ? 'html' : 'stex';
  const text = typeof obj.text === 'string' ? obj.text : '';
  return { type, text };
}

function normalizeVariable(raw: unknown): Variable {
  const v = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    id: typeof v.id === 'string' ? v.id : '',
    name: typeof v.name === 'string' ? v.name : '',
    mathValue: normalizeMathValue(v.mathValue),
    toCalc: typeof v.toCalc === 'string' ? v.toCalc : '',
    description: typeof v.description === 'string' ? v.description : undefined,
    startDefaultValue: typeof v.startDefaultValue === 'number' ? v.startDefaultValue : undefined,
    endDefaultValue: typeof v.endDefaultValue === 'number' ? v.endDefaultValue : undefined,
    ticksDefaultValue: typeof v.ticksDefaultValue === 'number' ? v.ticksDefaultValue : undefined,
    defaultAxis: normalizeAxis(v.defaultAxis),
    defaultValue: typeof v.defaultValue === 'number' ? v.defaultValue : undefined,
    defaultUnit: typeof v.defaultUnit === 'string' ? v.defaultUnit : undefined,
    quantity: typeof v.quantity === 'string' ? v.quantity : undefined,
  };
}

function normalizeTags(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = Array.from(
    new Set(
      raw
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  );
  return cleaned.length > 0 ? cleaned : undefined;
}

function normalizeLikedBy(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const uids = Array.from(
    new Set(raw.filter((item): item is string => typeof item === 'string' && item.trim() !== '')),
  );
  return uids.length > 0 ? uids : undefined;
}

export function fromFirestore(id: string, data: DocumentData): Equation {
  const variables = Array.isArray(data.variables) ? data.variables.map(normalizeVariable) : [];
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Untitled Equation',
    mathValue: normalizeMathValue(data.mathValue),
    description: typeof data.description === 'string' ? data.description : '',
    tags: normalizeTags(data.tags),
    likedBy: normalizeLikedBy(data.likedBy),
    author_uid: typeof data.author_uid === 'string' ? data.author_uid : '',
    createAt: (data.createAt as Equation['createAt']) ?? null,
    updateAt: (data.updateAt as Equation['updateAt']) ?? null,
    variables,
  };
}

export function toFirestore(input: EquationInput): Record<string, unknown> {
  return stripUndefined({
    name: input.name,
    mathValue: {
      type: input.mathValue.type,
      text: input.mathValue.text,
    },
    description: input.description,
    tags: input.tags && input.tags.length > 0 ? input.tags : undefined,
    author_uid: input.author_uid,
    variables: input.variables.map((v) =>
      stripUndefined({
        id: v.id,
        name: v.name,
        mathValue: {
          type: v.mathValue.type,
          text: v.mathValue.text,
        },
        toCalc: v.toCalc,
        description: v.description,
        startDefaultValue: v.startDefaultValue,
        endDefaultValue: v.endDefaultValue,
        ticksDefaultValue: v.ticksDefaultValue,
        defaultAxis: v.defaultAxis ?? '',
        defaultValue: v.defaultValue,
        defaultUnit: v.defaultUnit,
        quantity: v.quantity,
      }),
    ),
  });
}

function getTimestampMs(val: Equation['updateAt']): number {
  if (!val) return 0;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'string') return new Date(val).getTime() || 0;
  if (typeof val === 'object' && 'toMillis' in val && typeof val.toMillis === 'function') {
    return val.toMillis();
  }
  return 0;
}

export async function listEquations(): Promise<Equation[]> {
  if (!isFirebaseConfigured || !db) {
    return [...demoStore];
  }
  try {
    const snapshot = await getDocs(collection(db, COLLECTION_NAME));
    const items = snapshot.docs.map((d) => fromFirestore(d.id, d.data()));
    items.sort((a, b) => getTimestampMs(b.updateAt) - getTimestampMs(a.updateAt));
    writeOfflineEquations(items);
    return items;
  } catch {
    const cached = readOfflineEquations();
    if (cached && cached.length > 0) return cached;
    return [...demoStore];
  }
}

export async function getEquationById(id: string): Promise<Equation | null> {
  const cleanId = id.split('#')[0];
  if (!isFirebaseConfigured || !db) {
    return demoStore.find((eq) => eq.id === cleanId) ?? null;
  }
  try {
    const snap = await getDoc(doc(db, COLLECTION_NAME, cleanId));
    if (!snap.exists()) {
      return null;
    }
    return fromFirestore(snap.id, snap.data());
  } catch {
    const cached = readOfflineEquations();
    return cached?.find((eq) => eq.id === cleanId) ?? null;
  }
}

export async function createEquation(input: EquationInput, customId?: string): Promise<Equation> {
  const cleanId = customId?.trim();
  if (!isFirebaseConfigured || !db) {
    if (cleanId && demoStore.some((eq) => eq.id === cleanId)) {
      throw new Error(`Equation ID "${cleanId}" is already taken.`);
    }
    const newEq: Equation = {
      ...input,
      id: cleanId || `eq-${Date.now()}`,
      createAt: new Date().toISOString(),
      updateAt: new Date().toISOString(),
    };
    demoStore.unshift(newEq);
    return newEq;
  }
  const payload = {
    ...toFirestore(input),
    createAt: serverTimestamp(),
    updateAt: serverTimestamp(),
  };
  if (cleanId) {
    const ref = doc(db, COLLECTION_NAME, cleanId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      throw new Error(`Equation ID "${cleanId}" is already taken.`);
    }
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return fromFirestore(cleanId, created.data() ?? payload);
  }
  const ref = await addDoc(collection(db, COLLECTION_NAME), payload);
  const created = await getDoc(ref);
  return fromFirestore(ref.id, created.data() ?? payload);
}

export async function updateEquation(id: string, input: EquationInput): Promise<Equation> {
  if (!isFirebaseConfigured || !db) {
    const idx = demoStore.findIndex((eq) => eq.id === id);
    const prevLikedBy = idx >= 0 ? demoStore[idx].likedBy : undefined;
    const updated: Equation = {
      ...input,
      id,
      likedBy: prevLikedBy,
      updateAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      demoStore[idx] = updated;
    }
    return updated;
  }
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, {
    ...toFirestore(input),
    updateAt: serverTimestamp(),
  });
  const snap = await getDoc(ref);
  return fromFirestore(id, snap.data() ?? input);
}

export async function toggleEquationLike(
  id: string,
  uid: string,
  currentlyLiked: boolean,
): Promise<string[]> {
  if (!isFirebaseConfigured || !db) {
    const target = demoStore.find((eq) => eq.id === id);
    if (!target) return [];
    const current = target.likedBy ?? [];
    const next = currentlyLiked
      ? current.filter((u) => u !== uid)
      : Array.from(new Set([...current, uid]));
    target.likedBy = next.length > 0 ? next : undefined;
    return next;
  }
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, {
    likedBy: currentlyLiked ? arrayRemove(uid) : arrayUnion(uid),
  });
  const snap = await getDoc(ref);
  return normalizeLikedBy(snap.data()?.likedBy) ?? [];
}

export async function deleteEquation(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const idx = demoStore.findIndex((eq) => eq.id === id);
    if (idx >= 0) demoStore.splice(idx, 1);
    return;
  }
  await deleteDoc(doc(db, COLLECTION_NAME, id));
}
