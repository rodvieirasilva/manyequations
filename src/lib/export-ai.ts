import type { Equation } from '@/types/equation';
import { stripHtml } from './sanitize';

/**
 * Exports an equation into clean Markdown suitable for LLMs and documentation.
 */
export function equationToMarkdown(eq: Equation): string {
  const lines: string[] = [`# ${eq.name}`, '', '## Formula', '', eq.mathValue.text || '', ''];

  const desc = stripHtml(eq.description);
  if (desc) {
    lines.push('## Description', '', desc, '');
  }

  if (eq.variables.length > 0) {
    lines.push(
      '## Variables',
      '',
      '| ID | Name | Unit | Formula (`toCalc`) |',
      '| --- | --- | --- | --- |',
    );
    for (const v of eq.variables) {
      const unit = v.defaultUnit || '-';
      lines.push(`| \`${v.id}\` | ${v.name} | ${unit} | \`${v.toCalc}\` |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Exports an equation as formatted JSON.
 */
export function equationToJson(eq: Equation): string {
  return JSON.stringify(
    {
      id: eq.id,
      name: eq.name,
      mathValue: eq.mathValue,
      description: stripHtml(eq.description),
      variables: eq.variables.map((v) => ({
        id: v.id,
        name: v.name,
        mathValue: v.mathValue,
        toCalc: v.toCalc,
        defaultUnit: v.defaultUnit ?? null,
        quantity: v.quantity ?? null,
        defaultValue: v.defaultValue ?? null,
      })),
    },
    null,
    2,
  );
}

/**
 * Builds Schema.org JSON-LD metadata for search engines and AI agents.
 */
export function equationToJsonLd(eq: Equation, pageUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['MathSolver', 'CreativeWork'],
    name: eq.name,
    description: stripHtml(eq.description),
    url: pageUrl,
    encodingFormat: eq.mathValue.type === 'stex' ? 'application/x-tex' : 'text/html',
    text: eq.mathValue.text,
    potentialAction: {
      '@type': 'SolveMathAction',
      target: pageUrl,
      mathExpression: eq.mathValue.text,
    },
  };
}
