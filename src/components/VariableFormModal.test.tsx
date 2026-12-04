import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { VariableFormModal } from './VariableFormModal';

describe('VariableFormModal', () => {
  it('validates formula syntax, toggles symbol type, and cancels cleanly', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <LocaleProvider>
        <VariableFormModal onSave={onSave} onClose={onClose} />
      </LocaleProvider>,
    );

    await user.type(screen.getByTestId('var-id-input'), 'v');
    await user.type(screen.getByTestId('var-name-input'), 'Velocity');
    await user.type(screen.getByTestId('var-tocalc-input'), '1 + *');

    expect(screen.getByTestId('var-save-btn')).toBeDisabled();
    expect(screen.getByText(/Value expected/i)).toBeInTheDocument();

    await user.click(screen.getByTestId('var-desc-lang-pt-BR'));
    expect(screen.getByTestId('var-desc-lang-pt-BR')).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Close modal' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  }, 15000);
});
