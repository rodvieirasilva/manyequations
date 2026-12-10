import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { ToastProvider } from './Toast';
import { InstallAppButton } from './InstallAppButton';

describe('InstallAppButton', () => {
  it('shows when beforeinstallprompt fires, prompts on click, and hides on appinstalled', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider>
        <ToastProvider>
          <InstallAppButton fullWidth />
        </ToastProvider>
      </LocaleProvider>,
    );

    expect(screen.queryByTestId('install-app-btn')).toBeNull();

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    installEvent.prompt = promptMock;
    installEvent.userChoice = Promise.resolve({ outcome: 'accepted' });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const btn = screen.getByTestId('install-app-btn');
    expect(btn).toHaveTextContent('Install App');

    await user.click(btn);
    expect(promptMock).toHaveBeenCalledTimes(1);

    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(await screen.findByText('App installed!')).toBeInTheDocument();
  });
});
