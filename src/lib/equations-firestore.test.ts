import { describe, it, expect, vi } from 'vitest';

vi.mock('./firebase', () => ({
  isFirebaseConfigured: true,
  db: { __mock: true },
}));

const mockAddDoc = vi.fn().mockResolvedValue({ id: 'new-id' });
const mockSetDoc = vi.fn().mockResolvedValue(undefined);
const mockUpdateDoc = vi.fn().mockResolvedValue(undefined);
const mockDeleteDoc = vi.fn().mockResolvedValue(undefined);
const mockGetDoc = vi.fn().mockResolvedValue({
  exists: () => true,
  id: 'doc-1',
  data: () => ({
    name: 'Mock Eq',
    mathValue: { type: 'stex', text: 'x=1' },
    description: 'desc',
    author_uid: 'u1',
    updateAt: { toMillis: () => 1000 },
    variables: [],
  }),
});
const mockGetDocs = vi.fn().mockResolvedValue({
  docs: [
    {
      id: 'd1',
      data: () => ({ name: 'A', updateAt: new Date(100), variables: [] }),
    },
    {
      id: 'd2',
      data: () => ({ name: 'B', updateAt: '2026-01-01T00:00:00Z', variables: [] }),
    },
    {
      id: 'd3',
      data: () => ({ name: 'C', updateAt: { toMillis: () => 500 }, variables: [] }),
    },
  ],
});

vi.mock('firebase/firestore', () => ({
  arrayUnion: vi.fn((v) => ({ __union: v })),
  arrayRemove: vi.fn((v) => ({ __remove: v })),
  collection: vi.fn((_db, name) => ({ name })),
  doc: vi.fn((_db, col, id) => ({ col, id })),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  deleteDoc: (...args: unknown[]) => mockDeleteDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  serverTimestamp: () => 'SERVER_TS',
}));

import {
  createEquation,
  deleteEquation,
  getEquationById,
  listEquations,
  toggleEquationLike,
  updateEquation,
} from './equations';

describe('equations Firestore integration (mocked SDK)', () => {
  it('lists, gets, creates, updates, and deletes via Firestore SDK', async () => {
    const list = await listEquations();
    expect(list).toHaveLength(3);

    const single = await getEquationById('doc-1');
    expect(single?.name).toBe('Mock Eq');

    mockGetDoc.mockResolvedValueOnce({ exists: () => false });
    expect(await getEquationById('missing')).toBeNull();

    const created = await createEquation({
      name: 'Created',
      mathValue: { type: 'stex', text: 'a=b' },
      description: '',
      author_uid: 'u1',
      variables: [],
    });
    expect(created.id).toBe('new-id');

    mockGetDoc.mockResolvedValueOnce({ exists: () => false });
    const createdCustom = await createEquation(
      {
        name: 'Custom',
        mathValue: { type: 'stex', text: 'a=b' },
        description: '',
        author_uid: 'u1',
        variables: [],
      },
      'custom-slug',
    );
    expect(createdCustom.id).toBe('custom-slug');
    expect(mockSetDoc).toHaveBeenCalled();

    const updated = await updateEquation('doc-1', {
      name: 'Updated',
      mathValue: { type: 'stex', text: 'a=c' },
      description: '',
      author_uid: 'u1',
      variables: [],
    });
    expect(updated.id).toBe('doc-1');

    await deleteEquation('doc-1');
    expect(mockDeleteDoc).toHaveBeenCalled();

    mockGetDoc.mockResolvedValueOnce({ data: () => ({ likedBy: ['u1'] }) });
    expect(await toggleEquationLike('doc-1', 'u1', false)).toEqual(['u1']);

    mockGetDoc.mockResolvedValueOnce({ data: () => ({ likedBy: [] }) });
    expect(await toggleEquationLike('doc-1', 'u1', true)).toEqual([]);
  });
});
