import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './useAuth';

function AuthProbe() {
  const {
    user,
    isLoggedIn,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    resendVerification,
  } = useAuth();
  return (
    <div>
      <span data-testid="status">{isLoggedIn ? user?.email : 'guest'}</span>
      <button type="button" onClick={() => void signIn('a@b.com', '123456')}>
        in
      </button>
      <button type="button" onClick={() => void signUp('b@b.com', '123456')}>
        up
      </button>
      <button type="button" onClick={() => void signInWithGoogle()}>
        google
      </button>
      <button type="button" onClick={() => void signOut()}>
        out
      </button>
      <button type="button" onClick={() => void resetPassword('a@b.com')}>
        reset
      </button>
      <button type="button" onClick={() => void resendVerification()}>
        resend
      </button>
    </div>
  );
}

describe('useAuth (demo/fallback mode)', () => {
  it('supports signIn, signUp, Google, signOut, reset, and resend', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    expect(screen.getByTestId('status')).toHaveTextContent('guest');
    await user.click(screen.getByRole('button', { name: 'in' }));
    expect(screen.getByTestId('status')).toHaveTextContent('a@b.com');

    await user.click(screen.getByRole('button', { name: 'out' }));
    expect(screen.getByTestId('status')).toHaveTextContent('guest');

    await user.click(screen.getByRole('button', { name: 'google' }));
    expect(screen.getByTestId('status')).toHaveTextContent('demo@manyequations.app');

    await user.click(screen.getByRole('button', { name: 'up' }));
    expect(screen.getByTestId('status')).toHaveTextContent('guest');

    await user.click(screen.getByRole('button', { name: 'reset' }));
    await user.click(screen.getByRole('button', { name: 'resend' }));
  });
});
