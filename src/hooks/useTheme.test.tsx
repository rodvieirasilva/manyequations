import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from './useTheme';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      mode:{theme}
    </button>
  );
}

describe('useTheme', () => {
  it('toggles between light and dark and updates documentElement class', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    const btn = screen.getByRole('button');
    expect(btn).toHaveTextContent('mode:light');
    await user.click(btn);
    expect(btn).toHaveTextContent('mode:dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
