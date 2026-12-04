import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { UnitSelect } from './UnitSelect';

describe('UnitSelect', () => {
  it('searches physical quantities and SI or custom units', async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    const onUnitChange = vi.fn();

    render(
      <LocaleProvider>
        <UnitSelect
          quantity=""
          unit=""
          onQuantityChange={onQuantityChange}
          onUnitChange={onUnitChange}
        />
      </LocaleProvider>,
    );

    const qtyInput = screen.getByTestId('unit-quantity-input');
    await user.type(qtyInput, 'len');
    await user.click(screen.getByRole('option', { name: 'length' }));
    expect(onQuantityChange).toHaveBeenCalledWith('length');

    const unitInput = screen.getByTestId('unit-value-input');
    await user.type(unitInput, 'km/h');
    expect(onUnitChange).toHaveBeenLastCalledWith('h');
  });
});
