import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '@/hooks/useLocale';
import { AuthFormShell } from './AuthFormShell';

describe('AuthFormShell', () => {
  it('renders error alert, submitting state, and extra/footer slots', async () => {
    const user = userEvent.setup();
    const onEmailChange = vi.fn();
    const onPasswordChange = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

    render(
      <LocaleProvider>
        <AuthFormShell
          title="Sign In"
          subtitle="Welcome"
          error="Invalid credentials"
          email="a@b.com"
          password="secret"
          onEmailChange={onEmailChange}
          onPasswordChange={onPasswordChange}
          onSubmit={onSubmit}
          submitLabel="Go"
          submittingLabel="Loading..."
          submitting
          emailTestId="e"
          passwordTestId="p"
          submitTestId="s"
          icon={<span>*</span>}
          extra={<div>Extra</div>}
          footer={<div>Footer</div>}
        />
      </LocaleProvider>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials');
    expect(screen.getByTestId('s')).toHaveTextContent('Loading...');
    expect(screen.getByText('Extra')).toBeInTheDocument();
    await user.type(screen.getByTestId('e'), 'x');
    expect(onEmailChange).toHaveBeenCalled();
  });
});
