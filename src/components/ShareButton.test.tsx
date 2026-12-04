import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { ToastProvider } from './Toast';
import { ShareButton } from './ShareButton';
import type { Equation } from '@/types/equation';

const sampleEq: Equation = {
  id: 'eq-1',
  name: 'Kinetic Energy',
  mathValue: { type: 'stex', text: 'E_k = 0.5 m v^2' },
  description: '<p>Energy of motion</p>',
  author_uid: 'u1',
  variables: [],
};

describe('ShareButton', () => {
  it('copies AI Markdown, URL, and downloads JSON', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    render(
      <LocaleProvider>
        <ToastProvider>
          <ShareButton equation={sampleEq} />
        </ToastProvider>
      </LocaleProvider>,
    );

    await user.click(screen.getByTestId('share-menu-trigger'));
    await user.click(screen.getByTestId('copy-ai-markdown-btn'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('# Kinetic Energy'));

    await user.click(screen.getByTestId('share-menu-trigger'));
    await user.click(screen.getByTestId('copy-link-btn'));
    expect(writeText).toHaveBeenCalledTimes(2);

    await user.click(screen.getByTestId('share-menu-trigger'));
    await user.click(screen.getByTestId('download-json-btn'));
    expect(URL.createObjectURL).toHaveBeenCalled();

    Object.defineProperty(navigator, 'share', {
      value: vi.fn().mockResolvedValue(undefined),
      configurable: true,
    });
    await user.click(screen.getByTestId('share-menu-trigger'));
    await user.click(screen.getByRole('menuitem', { name: 'Share Link' }));
    expect(navigator.share).toHaveBeenCalled();
  });
});
