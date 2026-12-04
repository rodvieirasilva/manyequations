import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { VariableCalculator } from './VariableCalculator';
import type { Variable } from '@/types/equation';

const targetVar: Variable = {
  id: 'x',
  name: 'Root',
  mathValue: { type: 'stex', text: 'x' },
  toCalc: '(-b + Math.sqrt(b*b - 4*a*c)) / (2*a)',
  defaultUnit: 'dimensionless',
};

const siblings: Variable[] = [
  { id: 'a', name: 'A', mathValue: { type: 'stex', text: 'a' }, toCalc: '1', defaultValue: 1 },
  { id: 'b', name: 'B', mathValue: { type: 'stex', text: 'b' }, toCalc: '-3', defaultValue: -3 },
  { id: 'c', name: 'C', mathValue: { type: 'stex', text: 'c' }, toCalc: '2', defaultValue: 2 },
];

describe('VariableCalculator', () => {
  it('computes initial value and updates when sibling inputs change', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider>
        <VariableCalculator variable={targetVar} siblings={siblings} defaultExpanded />
      </LocaleProvider>,
    );

    expect(screen.getByTestId('calc-result-x')).toHaveTextContent('2');

    const inputB = screen.getByTestId('calc-input-x-b');
    await user.clear(inputB);
    await user.type(inputB, '-5');
    const inputC = screen.getByTestId('calc-input-x-c');
    await user.clear(inputC);
    await user.type(inputC, '6');

    expect(screen.getByTestId('calc-result-x')).toHaveTextContent('3');
  });

  it('respects URL initialValues override', () => {
    render(
      <LocaleProvider>
        <VariableCalculator
          variable={targetVar}
          siblings={siblings}
          initialValues={{ a: 1, b: -5, c: 6 }}
          defaultExpanded
        />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('calc-result-x')).toHaveTextContent('3');
  });

  it('toggles accordion and handles input changes', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider>
        <VariableCalculator variable={targetVar} siblings={siblings} />
      </LocaleProvider>,
    );

    await user.click(screen.getByTestId('variable-toggle-x'));
    expect(screen.getByTestId('calc-result-x')).toBeInTheDocument();
    await user.click(screen.getByTestId('variable-toggle-x'));
    expect(screen.queryByTestId('calc-result-x')).toBeNull();
  });

  it('renders localized variable descriptions according to active locale', () => {
    window.localStorage.setItem('manyequations-locale', 'pt-BR');
    render(
      <LocaleProvider>
        <VariableCalculator
          variable={{
            ...targetVar,
            description:
              '<!-- lang:en --><p>Fallback EN</p><!-- /lang --><!-- lang:pt-BR --><p>Raiz principal</p><!-- /lang -->',
          }}
          siblings={siblings}
          defaultExpanded
        />
      </LocaleProvider>,
    );
    expect(screen.getByText('Raiz principal')).toBeInTheDocument();
    window.localStorage.clear();
  });
});
