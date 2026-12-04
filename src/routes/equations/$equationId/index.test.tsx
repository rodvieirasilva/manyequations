import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { LocaleProvider } from '@/hooks/useLocale';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from '@/components/Toast';

const mockNavigate = vi.fn();

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>();
  return {
    ...actual,
    createFileRoute: () => (opts: Record<string, unknown>) => ({
      ...opts,
      options: opts,
      useParams: () => ({ equationId: 'ideal-gas-law' }),
      useSearch: () => ({}),
    }),
    useNavigate: () => mockNavigate,
    Link: ({ children, to, ...rest }: { children: React.ReactNode; to: string }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
  };
});

vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="mock-chart" />,
}));

import { Route as DetailRoute } from './index';

function SignInTrigger() {
  const { signIn } = useAuth();
  return (
    <button type="button" onClick={() => void signIn('demo@manyequations.app', '123')}>
      do-signin
    </button>
  );
}

describe('Equation Detail Page', () => {
  it('switches tabs, opens delete modal, and cancels/confirms delete', async () => {
    const DetailComp = DetailRoute.options.component!;
    const user = userEvent.setup();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <LocaleProvider>
          <ThemeProvider>
            <AuthProvider>
              <ToastProvider>
                <SignInTrigger />
                <DetailComp />
              </ToastProvider>
            </AuthProvider>
          </ThemeProvider>
        </LocaleProvider>
      </QueryClientProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId('equation-title')).toHaveTextContent('Ideal Gas Law'),
    );

    await user.click(screen.getByTestId('tab-description'));
    expect(screen.getByTestId('tab-panel-description')).toBeInTheDocument();

    await user.click(screen.getByTestId('tab-chart'));
    expect(screen.getByTestId('tab-panel-chart')).toBeInTheDocument();

    await user.click(screen.getByTestId('tab-variables'));
    expect(screen.getByTestId('tab-panel-variables')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'do-signin' }));
    expect(screen.getByTestId('edit-equation-btn')).toBeInTheDocument();
    expect(screen.getByTestId('fork-equation-btn')).toBeInTheDocument();

    await user.click(screen.getByTestId('delete-equation-btn'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByTestId('delete-equation-btn'));
    await user.click(screen.getByTestId('confirm-delete-btn'));
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith({ to: '/' }));
  });
});
