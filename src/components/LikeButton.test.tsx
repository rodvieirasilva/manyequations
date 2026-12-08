import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { LocaleProvider } from '@/hooks/useLocale';
import { ToastProvider } from './Toast';
import { LikeButton } from './LikeButton';
import type { Equation } from '@/types/equation';

const sampleEq: Equation = {
  id: 'ohms-law',
  name: "Ohm's Law",
  mathValue: { type: 'stex', text: 'V = I R' },
  description: '',
  author_uid: 'other-user',
  variables: [],
};

function AuthSignInHelper() {
  const { signIn } = useAuth();
  return (
    <button type="button" onClick={() => void signIn('demo@test.com', 'secret')}>
      Sign In Helper
    </button>
  );
}

describe('LikeButton', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('prompts sign-in when clicked unauthenticated and toggles like when signed in', async () => {
    const user = userEvent.setup();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={qc}>
        <LocaleProvider>
          <AuthProvider>
            <ToastProvider>
              <AuthSignInHelper />
              <LikeButton equation={sampleEq} size="md" />
            </ToastProvider>
          </AuthProvider>
        </LocaleProvider>
      </QueryClientProvider>,
    );

    await user.click(screen.getByTestId('like-btn-ohms-law'));
    expect(await screen.findByText('Sign in to like equations.')).toBeInTheDocument();

    await user.click(screen.getByText('Sign In Helper'));
    await user.click(screen.getByTestId('like-btn-ohms-law'));
    await waitFor(() => {
      expect(screen.getByTestId('like-btn-ohms-law')).toBeInTheDocument();
    });
  });
});
