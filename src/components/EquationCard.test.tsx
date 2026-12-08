import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { LocaleProvider } from '@/hooks/useLocale';
import { useLocale } from '@/lib/i18n';
import { EquationCard } from './EquationCard';
import type { Equation } from '@/types/equation';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={props.to}>{children}</a>
  ),
}));

function LocaleSwitcherHelper() {
  const { setLocale } = useLocale();
  return (
    <button type="button" onClick={() => setLocale('pt-BR')}>
      Switch PT-BR
    </button>
  );
}

describe('EquationCard', () => {
  it('renders equation title, formula, and singular/plural variable count', () => {
    const eq1: Equation = {
      id: 'e1',
      name: 'Single Var',
      mathValue: { type: 'stex', text: 'x = 1' },
      description: '<p>Test</p>',
      tags: ['algebra', 'math'],
      author_uid: 'u1',
      variables: [{ id: 'x', name: 'X', mathValue: { type: 'stex', text: 'x' }, toCalc: '1' }],
    };
    const { rerender } = render(
      <LocaleProvider>
        <EquationCard equation={eq1} />
      </LocaleProvider>,
    );
    expect(screen.getByText('Single Var')).toBeInTheDocument();
    expect(screen.getByText('#algebra')).toBeInTheDocument();
    expect(screen.getByText('1 variable')).toBeInTheDocument();

    rerender(
      <LocaleProvider>
        <EquationCard equation={{ ...eq1, description: '', variables: [] }} />
      </LocaleProvider>,
    );
    expect(screen.getByText('0 variables')).toBeInTheDocument();
  });

  it('reloads localized title and description when locale changes', () => {
    const eq: Equation = {
      id: 'e2',
      name: '<!-- lang:en -->Ohm Law<!-- /lang --><!-- lang:pt-BR -->Lei de Ohm<!-- /lang -->',
      mathValue: { type: 'stex', text: 'V = I R' },
      description:
        '<!-- lang:en --><p>English desc</p><!-- /lang --><!-- lang:pt-BR --><p>Descrição PT</p><!-- /lang -->',
      author_uid: 'u1',
      variables: [],
    };
    render(
      <LocaleProvider>
        <LocaleSwitcherHelper />
        <EquationCard equation={eq} />
      </LocaleProvider>,
    );
    expect(screen.getByText('Ohm Law')).toBeInTheDocument();
    expect(screen.getByText('English desc')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Switch PT-BR'));
    expect(screen.getByText('Lei de Ohm')).toBeInTheDocument();
    expect(screen.getByText('Descrição PT')).toBeInTheDocument();
  });
});
