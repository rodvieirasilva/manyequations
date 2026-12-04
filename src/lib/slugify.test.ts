import { describe, it, expect } from 'vitest';
import { isValidSlug, toSlug } from './slugify';

describe('slugify', () => {
  it('converts accented and spaced titles into kebab-case slugs', () => {
    expect(toSlug('Quadratic Formula')).toBe('quadratic-formula');
    expect(toSlug('Função Horária do Deslocamento')).toBe('funcao-horaria-do-deslocamento');
    expect(toSlug("Newton's 2nd Law!!")).toBe('newton-s-2nd-law');
    expect(toSlug('   ---   ')).toBe('');
  });

  it('validates friendly URL slugs', () => {
    expect(isValidSlug('quadratic-formula')).toBe(true);
    expect(isValidSlug('eq1')).toBe(true);
    expect(isValidSlug('Invalid_Slug')).toBe(false);
    expect(isValidSlug('-bad-')).toBe(false);
    expect(isValidSlug('')).toBe(false);
  });
});
