import type { Equation, Locale } from '@/types/equation';
import { resolveLocalizedText } from './i18n';
import { stripHtml } from './sanitize';

/**
 * Exports an equation into clean Markdown suitable for LLMs and documentation.
 */
export function equationToMarkdown(eq: Equation, locale: Locale = 'en'): string {
  const name = resolveLocalizedText(eq.name, locale);
  const lines: string[] = [`# ${name}`, '', '## Formula', '', eq.mathValue.text || '', ''];

  const desc = stripHtml(resolveLocalizedText(eq.description, locale));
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
      lines.push(
        `| \`${v.id}\` | ${resolveLocalizedText(v.name, locale)} | ${unit} | \`${v.toCalc}\` |`,
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Exports an equation as formatted JSON.
 */
export function equationToJson(eq: Equation, locale: Locale = 'en'): string {
  return JSON.stringify(
    {
      id: eq.id,
      name: resolveLocalizedText(eq.name, locale),
      mathValue: eq.mathValue,
      description: stripHtml(resolveLocalizedText(eq.description, locale)),
      variables: eq.variables.map((v) => ({
        id: v.id,
        name: resolveLocalizedText(v.name, locale),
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
export function equationToJsonLd(
  eq: Equation,
  pageUrl: string,
  locale: Locale = 'en',
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['MathSolver', 'CreativeWork'],
    name: resolveLocalizedText(eq.name, locale),
    description: stripHtml(resolveLocalizedText(eq.description, locale)),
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
