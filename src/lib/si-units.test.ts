import { describe, it, expect } from 'vitest';
import { getQuantities, getUnitsForQuantity, SI_UNITS } from './si-units';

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
});
