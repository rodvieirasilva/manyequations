import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import {
  getSavedOfflineEquation,
  getSavedOfflineEquations,
  isEquationSavedOffline,
  warmServiceWorkerForEquation,
} from '@/lib/offline-cache';
import type { Equation } from '@/types/equation';
import { ToastProvider } from './Toast';
import { OfflineButton } from './OfflineButton';

const sampleEq: Equation = {
  id: 'ohms-law',
  name: "Ohm's Law",
  mathValue: { type: 'stex', text: 'V = I R' },
  description: '',
  author_uid: 'other-user',
  variables: [],
};

describe('OfflineButton & per-equation offline-cache', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves and removes a single equation offline', async () => {
    const user = userEvent.setup();
    expect(isEquationSavedOffline('ohms-law')).toBe(false);
    expect(getSavedOfflineEquation('ohms-law')).toBeNull();
    expect(getSavedOfflineEquations()).toEqual([]);

    render(
      <LocaleProvider>
        <ToastProvider>
          <OfflineButton equation={sampleEq} size="md" />
        </ToastProvider>
      </LocaleProvider>,
    );

    const btn = screen.getByTestId('offline-btn-ohms-law');
    expect(btn).toHaveTextContent('Save Offline');
    expect(btn).toHaveAttribute('aria-pressed', 'false');

    await user.click(btn);
    expect(await screen.findByText('Equation saved for offline use!')).toBeInTheDocument();
    expect(btn).toHaveTextContent('Saved Offline');
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(isEquationSavedOffline('ohms-law')).toBe(true);
    expect(getSavedOfflineEquation('ohms-law')?.id).toBe('ohms-law');
    expect(getSavedOfflineEquations()).toHaveLength(1);

    await warmServiceWorkerForEquation('ohms-law');

    await user.click(btn);
    expect(await screen.findByText('Removed from offline storage.')).toBeInTheDocument();
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(isEquationSavedOffline('ohms-law')).toBe(false);
    expect(getSavedOfflineEquations()).toEqual([]);
  });
});
