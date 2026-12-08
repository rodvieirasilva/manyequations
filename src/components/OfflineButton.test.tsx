import { describe, it, expect, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import {
  getOfflineStatus,
  readOfflineEquations,
  warmServiceWorkerCache,
  writeOfflineEquations,
} from '@/lib/offline-cache';
import { ToastProvider } from './Toast';
import { OfflineButton } from './OfflineButton';

describe('OfflineButton & offline-cache', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves equations offline, updates status, and reacts to offline/online events', async () => {
    const user = userEvent.setup();
    expect(getOfflineStatus()).toEqual({ savedAt: null, count: 0 });
    expect(readOfflineEquations()).toBeNull();

    render(
      <LocaleProvider>
        <ToastProvider>
          <OfflineButton />
        </ToastProvider>
      </LocaleProvider>,
    );

    const btn = screen.getByTestId('save-offline-btn');
    expect(btn).toHaveTextContent('Save Offline');

    await user.click(btn);
    expect(await screen.findByText(/Saved equations for offline use/i)).toBeInTheDocument();
    expect(btn).toHaveTextContent('Saved Offline');
    expect(getOfflineStatus().count).toBeGreaterThan(0);
    expect(readOfflineEquations()?.length).toBeGreaterThan(0);

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(btn).toHaveTextContent('Saved Offline');

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    await warmServiceWorkerCache();

    const status = writeOfflineEquations([]);
    expect(status.count).toBe(0);
  });
});
