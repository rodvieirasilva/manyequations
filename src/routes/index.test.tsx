import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { LocaleProvider } from '@/hooks/useLocale';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from '@/components/Toast';

let mockSearchQ = '';
const listeners = new Set<() => void>();

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>();
  return {
    ...actual,
    createFileRoute: () => (opts: Record<string, unknown>) => ({
      ...opts,
      options: opts,
      useSearch: () => ({ q: mockSearchQ }),
    }),
    useNavigate: () => (opts: { search?: { q?: string } }) => {
      mockSearchQ = opts.search?.q ?? '';
      listeners.forEach((fn) => fn());
    },
    Link: ({ children, to, ...rest }: { children: React.ReactNode; to: string }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
  };
});

import { useState, useEffect } from 'react';
import { Route as IndexRoute } from './index';

function SignInTrigger() {
  const { signIn } = useAuth();
  return (
    <button type="button" onClick={() => void signIn('demo@manyequations.app', '123')}>
      do-signin
    </button>
  );
}

function Harness() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const fn = () => setTick((t) => t + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  const Comp = IndexRoute.options.component!;
  return <Comp />;
}

describe('Home Page (/)', () => {
  it('filters equations via search, clear button, and My Equations toggle', async () => {
    mockSearchQ = '';
    const user = userEvent.setup();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <LocaleProvider>
          <ThemeProvider>
            <AuthProvider>
              <ToastProvider>
                <SignInTrigger />
                <Harness />
              </ToastProvider>
            </AuthProvider>
          </ThemeProvider>
        </LocaleProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('equations-grid')).toBeInTheDocument());

    await user.type(screen.getByTestId('home-search-input'), 'Kinetic');
    await waitFor(() =>
      expect(screen.getByTestId('equation-card-kinetic-energy')).toBeInTheDocument(),
    );

    await user.click(screen.getByTestId('home-search-clear'));
    await waitFor(() => expect(screen.getByTestId('equation-card-ohms-law')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'do-signin' }));
    await user.click(screen.getByTestId('filter-my-equations'));
    expect(screen.queryByTestId('equation-card-ohms-law')).toBeNull();
    await user.click(screen.getByTestId('filter-favorites'));
    expect(screen.getByText('No favorite equations yet')).toBeInTheDocument();
    await user.click(screen.getByTestId('filter-all-equations'));
    expect(screen.getByTestId('equation-card-ohms-law')).toBeInTheDocument();
    await user.click(screen.getByTestId('like-btn-ohms-law'));
    await user.click(screen.getByTestId('filter-favorites'));
    await waitFor(() => expect(screen.getByTestId('equation-card-ohms-law')).toBeInTheDocument());
  }, 15000);
});
