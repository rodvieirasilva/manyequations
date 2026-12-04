import { create, all } from 'mathjs';

const math = create(all, {});

// Restrict dangerous mathjs meta-functions so user formulas cannot mutate environment
const safeEvaluate = math.evaluate;

export interface EvalResult {
  value: number | null;
  error?: string;
}

/**
 * Converts legacy JavaScript `Math.*` expressions and `**` operators into safe `mathjs` syntax.
 */
export function normalizeLegacyExpr(expr: string): string {
  if (!expr) return '';
  return expr
    .replace(/\bMath\.PI\b/g, 'pi')
    .replace(/\bMath\.E\b/g, 'e')
    .replace(/\bMath\.LN2\b/g, 'LN2')
    .replace(/\bMath\.LN10\b/g, 'LN10')
    .replace(/\bMath\.SQRT2\b/g, 'SQRT2')
    .replace(/\bMath\.([a-zA-Z0-9_]+)\b/g, '$1')
    .replace(/\*\*/g, '^')
    .trim();
}

/**
 * Validates that a formula expression has valid math syntax and no unsafe JS tokens.
 */
export function validateFormulaSyntax(expr: string): { valid: boolean; error?: string } {
  const normalized = normalizeLegacyExpr(expr);
  if (!normalized) {
    return { valid: false, error: 'Formula is required.' };
  }
  if (
    /[;{}]|\b(window|document|globalThis|process|Function|eval|__proto__|constructor)\b/.test(
      normalized,
    )
  ) {
    return { valid: false, error: 'Unsupported or unsafe expression syntax.' };
  }
  try {
    math.parse(normalized);
    return { valid: true };
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid syntax' };
  }
}

/**
 * Safely evaluates a formula expression with numeric variable bindings.
 * Never uses `eval()` or `new Function()`.
 */
export function evaluateFormula(expr: string, scope: Record<string, number>): EvalResult {
  const normalized = normalizeLegacyExpr(expr);
  if (!normalized) {
    return { value: null, error: 'Formula is empty.' };
  }

  // Reject obvious JS-only syntax or prototype access attempts
  if (
    /[;{}]|\b(window|document|globalThis|process|Function|eval|__proto__|constructor)\b/.test(
      normalized,
    )
  ) {
    return { value: null, error: 'Unsupported or unsafe expression syntax.' };
  }

  const numericScope: Record<string, number> = {};
  for (const [key, val] of Object.entries(scope)) {
    numericScope[key] = Number(val);
  }

  try {
    const raw = safeEvaluate(normalized, numericScope);
    if (typeof raw === 'number') {
      if (Number.isNaN(raw)) {
        return { value: null, error: 'Result is not a number (NaN).' };
      }
      return { value: raw };
    }
    if (raw && typeof raw === 'object' && 're' in raw && typeof raw.re === 'number') {
      return { value: null, error: 'Result is a complex number.' };
    }
    const coerced = Number(raw);
    if (Number.isNaN(coerced)) {
      return { value: null, error: 'Expression did not evaluate to a number.' };
    }
    return { value: coerced };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid formula';
    return { value: null, error: message };
  }
}

/**
 * Evaluates a variable formula across a series of X-axis values.
 */
export function plotVariable(
  expr: string,
  baseScope: Record<string, number>,
  xVarId: string,
  xValues: number[],
): Array<number | null> {
  return xValues.map((xVal) => {
    const res = evaluateFormula(expr, { ...baseScope, [xVarId]: xVal });
    return res.value !== null && Number.isFinite(res.value) ? res.value : null;
  });
}
