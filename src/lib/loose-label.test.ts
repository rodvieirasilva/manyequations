import { describe, it, expect } from 'vitest';
import { looseLabels } from './loose-label';

describe('looseLabels', () => {
  it('generates nice tick intervals across a positive range', () => {
    const ticks = looseLabels(0, 10, 5);
    expect(ticks.length).toBeGreaterThanOrEqual(3);
    expect(ticks[0]).toBeLessThanOrEqual(0);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(10);
  });

  it('handles negative and inverted ranges', () => {
    const ticks = looseLabels(5, -5, 5);
    expect(ticks[0]).toBeLessThanOrEqual(-5);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(5);
  });

  it('handles equal min/max and non-finite inputs', () => {
    expect(looseLabels(4, 4, 5)).toEqual([4]);
    expect(looseLabels(Number.NaN, 10, 5)).toEqual([]);
  });
});
