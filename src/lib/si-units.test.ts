import { describe, it, expect } from 'vitest';
import {
  getQuantities,
  getUnitsForQuantity,
  SI_UNITS,
  translateQuantity,
  translateUnit,
} from './si-units';

describe('si-units', () => {
  it('loads SI sections and quantities', () => {
    expect(Object.keys(SI_UNITS).length).toBeGreaterThan(0);
    const quantities = getQuantities();
    expect(quantities).toContain('length');
    expect(quantities).toContain('mass');
  });

  it('filters units by quantity or returns all units', () => {
    expect(getUnitsForQuantity('length')).toContain('meter (m)');
    expect(getUnitsForQuantity().length).toBeGreaterThan(20);
  });

  it('translates quantities and SI units to pt-BR and es', () => {
    expect(translateQuantity('length', 'en')).toBe('length');
    expect(translateQuantity('length', 'pt-BR')).toBe('comprimento');
    expect(translateQuantity('length', 'es')).toBe('longitud');
    expect(translateUnit('meter per second (m/s)', 'pt-BR')).toBe('metro por segundo (m/s)');
    expect(translateUnit('joule (J)', 'es')).toBe('julio (J)');
    expect(translateUnit('custom-unit', 'pt-BR')).toBe('custom-unit');
  });
});
