import { describe, it, expect } from 'vitest';
import {
  evaluateFormula,
  normalizeLegacyExpr,
  plotVariable,
  validateFormulaSyntax,
} from './math-eval';

describe('normalizeLegacyExpr', () => {
  it('converts Math.* functions and constants to mathjs syntax', () => {
    expect(normalizeLegacyExpr('Math.sqrt(a**2 + b**2) * Math.PI')).toBe('sqrt(a^2 + b^2) * pi');
    expect(normalizeLegacyExpr('Math.pow(x, 2) + Math.E')).toBe('pow(x, 2) + e');
    expect(normalizeLegacyExpr('')).toBe('');
  });
});

describe('validateFormulaSyntax', () => {
  it('accepts valid formulas and rejects empty, unsafe, or malformed ones', () => {
    expect(validateFormulaSyntax('0.5 * m * v^2').valid).toBe(true);
    expect(validateFormulaSyntax('').valid).toBe(false);
    expect(validateFormulaSyntax('window.location').valid).toBe(false);
    expect(validateFormulaSyntax('1 + * 2').valid).toBe(false);
  });
});

describe('evaluateFormula', () => {
  it('evaluates basic and legacy expressions accurately', () => {
    const res = evaluateFormula('(-b + Math.sqrt(b*b - 4*a*c)) / (2*a)', { a: 1, b: -3, c: 2 });
    expect(res.error).toBeUndefined();
    expect(res.value).toBeCloseTo(2);
  });

  it('returns error on empty or invalid expressions', () => {
    expect(evaluateFormula('', {}).value).toBeNull();
    expect(evaluateFormula('invalid(((', {}).error).toBeDefined();
  });

  it('rejects unsafe JavaScript/prototype injection attempts', () => {
    const res = evaluateFormula('window.alert(1); 42', {});
    expect(res.value).toBeNull();
    expect(res.error).toMatch(/unsafe|syntax/i);

    const protoRes = evaluateFormula('__proto__.polluted = true', {});
    expect(protoRes.value).toBeNull();
  });

  it('handles complex numbers and NaN safely', () => {
    const complexRes = evaluateFormula('sqrt(-1)', {});
    expect(complexRes.value).toBeNull();
    expect(complexRes.error).toMatch(/complex/i);

    const nanRes = evaluateFormula('0 / 0', {});
    expect(nanRes.value).toBeNull();
  });
});

describe('plotVariable', () => {
  it('evaluates across X values and turns Infinity into null', () => {
    const pts = plotVariable('1 / x', {}, 'x', [-1, 0, 2]);
    expect(pts[0]).toBe(-1);
    expect(pts[1]).toBeNull();
    expect(pts[2]).toBe(0.5);
  });
});
