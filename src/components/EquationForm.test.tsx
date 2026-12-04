import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EquationForm } from './EquationForm';

describe('EquationForm', () => {
  it('submits equation with name, formula, and added variable', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();

    render(
      <EquationForm
        mode="create"
        authorUid="u1"
        isSubmitting={false}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
    );

    await user.type(screen.getByTestId('eq-name-input'), 'Area of Circle');
    const mathInput = screen.getByTestId('eq-math-input');
    await user.clear(mathInput);
    await user.type(mathInput, 'A = \\pi r^2');

    await user.click(screen.getByTestId('add-variable-btn'));
    await user.type(screen.getByTestId('var-id-input'), 'A');
    await user.type(screen.getByTestId('var-name-input'), 'Area');
    await user.type(screen.getByTestId('var-tocalc-input'), 'Math.PI * r * r');
    await user.click(screen.getByTestId('var-save-btn'));

    await user.click(screen.getByTestId('eq-submit-btn'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Area of Circle',
        author_uid: 'u1',
        variables: [expect.objectContaining({ id: 'A', name: 'Area' })],
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Edit Area' }));
    await user.click(screen.getByTestId('var-save-btn'));
    await user.click(screen.getByRole('button', { name: 'Remove Area' }));
    expect(screen.getByText(/Add variables so users can calculate/i)).toBeInTheDocument();
  }, 15000);

  it('prefills fork mode with (Fork) suffix', () => {
    render(
      <EquationForm
        mode="fork"
        initial={{ name: 'Ohm Law', mathValue: { type: 'stex', text: 'V=IR' }, variables: [] }}
        authorUid="u2"
        isSubmitting={false}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByTestId('eq-name-input')).toHaveValue('Ohm Law (Fork)');
  });
});
