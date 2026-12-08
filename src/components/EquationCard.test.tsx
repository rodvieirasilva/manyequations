import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/hooks/useAuth';
import { LocaleProvider } from '@/hooks/useLocale';
import { ToastProvider } from '@/components/Toast';
import { useLocale } from '@/lib/i18n';
import { EquationCard } from './EquationCard';
import type { Equation } from '@/types/equation';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={props.to}>{children}</a>
  ),
}));

function TestProviders({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <LocaleProvider>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </LocaleProvider>
    </QueryClientProvider>
  );
}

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
      likedBy: ['u1', 'u2'],
      author_uid: 'u1',
      variables: [{ id: 'x', name: 'X', mathValue: { type: 'stex', text: 'x' }, toCalc: '1' }],
    };
    const { rerender } = render(
      <TestProviders>
        <EquationCard equation={eq1} />
      </TestProviders>,
    );
    expect(screen.getByText('Single Var')).toBeInTheDocument();
    expect(screen.getByText('#algebra')).toBeInTheDocument();
    expect(screen.getByText('1 variable')).toBeInTheDocument();
    expect(screen.getByTestId('like-count-e1')).toHaveTextContent('2');

    rerender(
      <TestProviders>
        <EquationCard equation={{ ...eq1, description: '', variables: [] }} />
      </TestProviders>,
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
      <TestProviders>
        <LocaleSwitcherHelper />
        <EquationCard equation={eq} />
      </TestProviders>,
    );
    expect(screen.getByText('Ohm Law')).toBeInTheDocument();
    expect(screen.getByText('English desc')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Switch PT-BR'));
    expect(screen.getByText('Lei de Ohm')).toBeInTheDocument();
    expect(screen.getByText('Descrição PT')).toBeInTheDocument();
  });
});
