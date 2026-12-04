import { describe, it, expect } from 'vitest';
import { equationToJson, equationToJsonLd, equationToMarkdown } from './export-ai';
import type { Equation } from '@/types/equation';

const sampleEq: Equation = {
  id: 'eq-1',
  name: 'Kinetic Energy',
  mathValue: { type: 'stex', text: '$$E_k = \\frac{1}{2} m v^2$$' },
  description: '<p>Energy of motion.</p>',
  author_uid: 'user-1',
  variables: [
    {
      id: 'Ek',
      name: 'Kinetic Energy',
      mathValue: { type: 'stex', text: 'E_k' },
      toCalc: '0.5 * m * v^2',
      defaultUnit: 'joule (J)',
      defaultValue: 0,
    },
  ],
};

describe('export-ai', () => {
  it('exports clean Markdown with variables table', () => {
    const md = equationToMarkdown(sampleEq);
    expect(md).toContain('# Kinetic Energy');
    expect(md).toContain('| `Ek` | Kinetic Energy | joule (J) | `0.5 * m * v^2` |');
  });

  it('exports structured JSON and JSON-LD', () => {
    const parsed = JSON.parse(equationToJson(sampleEq));
    expect(parsed.id).toBe('eq-1');
    expect(parsed.description).toBe('Energy of motion.');

    const ld = equationToJsonLd(sampleEq, 'https://manyequations.web.app/equations/eq-1');
    expect(ld['@type']).toEqual(['MathSolver', 'CreativeWork']);
  });

  it('handles equations with empty description/variables and html type', () => {
    const minimal: Equation = {
      id: 'eq-2',
      name: 'Minimal',
      mathValue: { type: 'html', text: '<span>x</span>' },
      description: '',
      author_uid: 'u1',
      variables: [],
    };
    const md = equationToMarkdown(minimal);
    expect(md).toContain('# Minimal');
    expect(md).not.toContain('## Variables');
    const ld = equationToJsonLd(minimal, 'https://manyequations.web.app/equations/eq-2');
    expect(ld.encodingFormat).toBe('text/html');
  });
});
