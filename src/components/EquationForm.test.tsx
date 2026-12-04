import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { EquationForm } from './EquationForm';

describe('EquationForm', () => {
  it('submits equation with name, formula, and added variable', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();

    render(
      <LocaleProvider>
        <EquationForm
          mode="create"
          authorUid="u1"
          isSubmitting={false}
          onSubmit={onSubmit}
          onCancel={onCancel}
        />
      </LocaleProvider>,
    );

    await user.type(screen.getByTestId('eq-name-input'), 'Area of Circle');
    expect(screen.getByTestId('eq-id-input')).toHaveValue('area-of-circle');
    const mathInput = screen.getByTestId('eq-math-input');
    await user.clear(mathInput);
    await user.type(mathInput, 'A = \\pi r^2');

    await user.click(screen.getByTestId('add-variable-btn'));
    await user.type(screen.getByTestId('var-id-input'), 'A');
    await user.type(screen.getByTestId('var-name-input'), 'Area');
    await user.type(screen.getByTestId('var-tocalc-input'), 'Math.PI * r * r');
    await user.click(screen.getByTestId('var-save-btn'));

    await user.click(screen.getByTestId('desc-lang-pt-BR'));
    expect(screen.getByTestId('desc-lang-pt-BR')).toHaveAttribute('aria-pressed', 'true');

    await user.type(screen.getByTestId('eq-tags-input'), 'Geometry{Enter}');
    await user.type(screen.getByTestId('eq-tags-input'), 'circles');
    await user.click(screen.getByTestId('eq-tag-add-btn'));
    expect(screen.getByTestId('eq-tag-remove-circles')).toBeInTheDocument();
    await user.click(screen.getByTestId('eq-tag-remove-circles'));

    await user.click(screen.getByTestId('eq-submit-btn'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Area of Circle',
        author_uid: 'u1',
        tags: ['geometry'],
        variables: [expect.objectContaining({ id: 'A', name: 'Area' })],
      }),
      'area-of-circle',
    );

    await user.click(screen.getByRole('button', { name: 'Edit Area' }));
    await user.click(screen.getByTestId('var-save-btn'));
    await user.click(screen.getByRole('button', { name: 'Remove Area' }));
    expect(screen.getByText(/Add variables so users can calculate/i)).toBeInTheDocument();
  }, 15000);

  it('prefills fork mode with (Fork) suffix and validates duplicate IDs', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider>
        <EquationForm
          mode="fork"
          initial={{ name: 'Ohm Law', mathValue: { type: 'stex', text: 'V=IR' }, variables: [] }}
          existingIds={['taken-id']}
          authorUid="u2"
          isSubmitting={false}
          onSubmit={vi.fn()}
          onCancel={vi.fn()}
        />
      </LocaleProvider>,
    );

    expect(screen.getByTestId('eq-name-input')).toHaveValue('Ohm Law (Fork)');
    const idInput = screen.getByTestId('eq-id-input');
    expect(idInput).toHaveValue('ohm-law-fork');
    await user.clear(idInput);
    await user.type(idInput, 'bad_slug');
    expect(screen.getByTestId('eq-id-error')).toHaveTextContent(/lowercase/i);

    await user.clear(idInput);
    await user.type(idInput, 'taken-id');
    expect(screen.getByTestId('eq-id-error')).toHaveTextContent(/already taken/i);
    expect(screen.getByTestId('eq-submit-btn')).toBeDisabled();
  });

  it('supports edit mode and displays submit errors', async () => {
    const user = userEvent.setup();
    const failingSubmit = vi.fn().mockRejectedValue(new Error('Network fail'));
    render(
      <LocaleProvider>
        <EquationForm
          mode="edit"
          initial={{ name: 'Ohm Law', mathValue: { type: 'stex', text: 'V=IR' }, variables: [] }}
          authorUid="u2"
          isSubmitting={false}
          onSubmit={failingSubmit}
          onCancel={vi.fn()}
        />
      </LocaleProvider>,
    );
    expect(screen.queryByTestId('eq-id-input')).toBeNull();
    await user.click(screen.getByTestId('desc-lang-pt-BR'));
    expect(screen.getByTestId('desc-lang-pt-BR')).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByTestId('eq-submit-btn'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Network fail');
  });
});
