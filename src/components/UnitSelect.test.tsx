import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitSelect } from './UnitSelect';

describe('UnitSelect', () => {
  it('allows selecting a quantity and typing/selecting a unit', async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    const onUnitChange = vi.fn();

    render(
      <UnitSelect
        quantity=""
        unit=""
        onQuantityChange={onQuantityChange}
        onUnitChange={onUnitChange}
      />,
    );

    await user.selectOptions(screen.getByLabelText(/physical quantity/i), 'length');
    expect(onQuantityChange).toHaveBeenCalledWith('length');

    await user.type(screen.getByPlaceholderText(/meter/i), 'm');
    expect(onUnitChange).toHaveBeenCalled();
  });
});
