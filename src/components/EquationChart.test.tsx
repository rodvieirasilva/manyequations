import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/hooks/useTheme';
import { LocaleProvider } from '@/hooks/useLocale';
import { EquationChart } from './EquationChart';
import type { Equation } from '@/types/equation';

vi.mock('react-chartjs-2', () => ({
  Line: ({
    data,
  }: {
    data: { labels: number[]; datasets: Array<{ data: Array<number | null> }> };
  }) => <div data-testid="mock-chart" data-points={JSON.stringify(data.datasets[0]?.data ?? [])} />,
}));

const eq: Equation = {
  id: 'ohms',
  name: "Ohm's Law",
  mathValue: { type: 'stex', text: 'V = I R' },
  description: '',
  author_uid: 'u1',
  variables: [
    {
      id: 'V',
      name: 'Voltage',
      mathValue: { type: 'stex', text: 'V' },
      toCalc: 'I * R',
      defaultAxis: 'Y',
      defaultValue: 10,
    },
    {
      id: 'I',
      name: 'Current',
      mathValue: { type: 'stex', text: 'I' },
      toCalc: 'V / R',
      defaultAxis: 'X',
      startDefaultValue: 0,
      endDefaultValue: 4,
      ticksDefaultValue: 5,
      defaultValue: 2,
    },
    {
      id: 'R',
      name: 'Resistance',
      mathValue: { type: 'stex', text: 'R' },
      toCalc: 'V / I',
      defaultValue: 5,
    },
  ],
};

describe('EquationChart', () => {
  it('renders chart controls, updates axes/range, and handles < 2 vars', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <LocaleProvider>
        <ThemeProvider>
          <EquationChart equation={eq} />
        </ThemeProvider>
      </LocaleProvider>,
    );

    expect(screen.getByTestId('equation-chart')).toBeInTheDocument();
    expect(screen.getByTestId('mock-chart')).toHaveAttribute('data-points', '[0,5,10,15,20]');

    await user.selectOptions(screen.getByTestId('chart-axis-x'), 'R');
    await user.clear(screen.getByTestId('chart-end'));
    await user.type(screen.getByTestId('chart-end'), '8');
    await user.clear(screen.getByTestId('chart-ticks'));
    await user.type(screen.getByTestId('chart-ticks'), '5');

    rerender(
      <LocaleProvider>
        <ThemeProvider>
          <EquationChart equation={{ ...eq, variables: [] }} />
        </ThemeProvider>
      </LocaleProvider>,
    );
    expect(screen.getByText(/at least two variables/i)).toBeInTheDocument();
  });
});
