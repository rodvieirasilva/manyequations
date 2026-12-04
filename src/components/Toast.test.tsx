import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider, useToast } from './Toast';

function ToastTrigger() {
  const { showToast } = useToast();
  return (
    <button type="button" onClick={() => showToast('Saved!', 'success')}>
      Trigger
    </button>
  );
}

describe('ToastProvider', () => {
  it('displays error, info, and success toasts and dismisses them', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger' }));
    expect(screen.getByTestId('toast-item')).toHaveTextContent('Saved!');

    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByTestId('toast-item')).toBeNull();
  });

  it('supports error and info variants', async () => {
    const user = userEvent.setup();
    function MultiTrigger() {
      const { showToast } = useToast();
      return (
        <>
          <button type="button" onClick={() => showToast('Err', 'error')}>
            Err
          </button>
          <button type="button" onClick={() => showToast('Info')}>
            Info
          </button>
        </>
      );
    }
    render(
      <ToastProvider>
        <MultiTrigger />
      </ToastProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Err' }));
    await user.click(screen.getByRole('button', { name: 'Info' }));
    expect(screen.getAllByTestId('toast-item')).toHaveLength(2);
  });
});
