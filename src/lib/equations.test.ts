import { describe, it, expect } from 'vitest';
import {
  createEquation,
  deleteEquation,
  fromFirestore,
  getEquationById,
  listEquations,
  toFirestore,
  toggleEquationLike,
  updateEquation,
} from './equations';

describe('equations converters and demo store', () => {
  it('normalizes legacy Firestore documents safely', () => {
    const eq = fromFirestore('abc', {
      name: 'Test Eq',
      mathValue: { type: 'stex', text: '$$a+b$$' },
      description: '<p>desc</p>',
      tags: [' Physics ', 'physics', 'Mechanics'],
      author_uid: 'u1',
      variables: [
        {
          id: 'a',
          name: 'Alpha',
          mathValue: { type: 'stex', text: 'a' },
          toCalc: 'b + 1',
          description:
            '<!-- lang:en --><p>Alpha</p><!-- /lang --><!-- lang:pt-BR --><p>Alfa</p><!-- /lang -->',
          defaultAxis: 'X',
          defaultValue: 5,
        },
        {
          id: 'b',
          name: 'Beta',
          defaultAxis: 'invalid',
        },
      ],
    });

    expect(eq.id).toBe('abc');
    expect(eq.tags).toEqual(['physics', 'mechanics']);
    expect(eq.variables).toHaveLength(2);
    expect(eq.variables[0].defaultAxis).toBe('X');
    expect(eq.variables[0].description).toContain('<!-- lang:pt-BR -->');
    expect(eq.variables[1].defaultAxis).toBe('');
    expect(eq.variables[1].mathValue).toEqual({ type: 'stex', text: '' });

    const minimal = fromFirestore('min', {});
    expect(minimal.name).toBe('Untitled Equation');
    expect(minimal.variables).toEqual([]);
  });

  it('strips undefined values in toFirestore', () => {
    const out = toFirestore({
      name: 'Eq',
      mathValue: { type: 'stex', text: 'x=1' },
      description: '',
      author_uid: 'u1',
      variables: [
        {
          id: 'x',
          name: 'X',
          mathValue: { type: 'stex', text: 'x' },
          toCalc: '1',
          description: undefined,
        },
      ],
    });

    const vars = out.variables as Array<Record<string, unknown>>;
    expect('description' in vars[0]).toBe(false);
  });

  it('supports CRUD operations in demo/fallback mode', async () => {
    const initial = await listEquations();
    expect(initial.length).toBeGreaterThan(0);

    const fetched = await getEquationById('quadratic-formula#Quadratic');
    expect(fetched?.name).toContain('Quadratic Formula');

    const created = await createEquation({
      name: 'New Test Eq',
      mathValue: { type: 'stex', text: 'y = 2x' },
      description: '<p>Linear</p>',
      author_uid: 'demo-user',
      variables: [],
    });
    expect(created.id).toBeDefined();

    const updated = await updateEquation(created.id, {
      name: 'Updated Test Eq',
      mathValue: { type: 'stex', text: 'y = 3x' },
      description: '<p>Updated</p>',
      author_uid: 'demo-user',
      variables: [],
    });
    expect(updated.name).toBe('Updated Test Eq');

    await deleteEquation(created.id);
    expect(await getEquationById(created.id)).toBeNull();

    const custom = await createEquation(
      {
        name: 'Custom Slug',
        mathValue: { type: 'stex', text: 'x=2' },
        description: '',
        author_uid: 'demo-user',
        variables: [],
      },
      'my-custom-slug',
    );
    expect(custom.id).toBe('my-custom-slug');
    await expect(
      createEquation(
        {
          name: 'Dup',
          mathValue: { type: 'stex', text: 'x=3' },
          description: '',
          author_uid: 'demo-user',
          variables: [],
        },
        'my-custom-slug',
      ),
    ).rejects.toThrow(/already taken/i);
    await deleteEquation('my-custom-slug');

    const liked = await toggleEquationLike('ohms-law', 'demo-user', false);
    expect(liked).toContain('demo-user');
    const unliked = await toggleEquationLike('ohms-law', 'demo-user', true);
    expect(unliked).not.toContain('demo-user');
  });
});
