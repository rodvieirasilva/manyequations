import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { LocaleProvider } from '@/hooks/useLocale';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from './Toast';
import { Layout } from './Layout';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to, ...rest }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

function SignInHelper() {
  const { signIn } = useAuth();
  return (
    <button type="button" onClick={() => void signIn('test@manyequations.app', '123456')}>
      helper-signin
    </button>
  );
}

describe('Layout', () => {
  it('renders navbar, footer version, theme toggle, user menu, and mobile drawer', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <Layout>
                <div>Main Content</div>
                <SignInHelper />
              </Layout>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </LocaleProvider>,
    );

    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(screen.getByTestId('app-version')).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByTestId('mobile-menu-open'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByTestId('mobile-menu-close'));
    expect(screen.queryByRole('dialog')).toBeNull();

    // Sign in and test user menu + sign out
    await user.click(screen.getByRole('button', { name: 'helper-signin' }));
    await user.click(screen.getByTestId('user-menu-trigger'));
    await user.click(screen.getByTestId('sign-out-btn'));
    expect(screen.getByTestId('nav-sign-in')).toBeInTheDocument();
  });
});
