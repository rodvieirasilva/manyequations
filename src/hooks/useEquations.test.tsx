import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useCreateEquation,
  useDeleteEquation,
  useEquation,
  useEquationsList,
  useToggleEquationLike,
  useUpdateEquation,
} from './useEquations';

function EquationsProbe() {
  const list = useEquationsList();
  const detail = useEquation('quadratic-formula');
  const createMut = useCreateEquation();
  const updateMut = useUpdateEquation('quadratic-formula');
  const deleteMut = useDeleteEquation();
  const likeMut = useToggleEquationLike();

  return (
    <div>
      <span data-testid="count">{list.data?.length ?? 0}</span>
      <span data-testid="detail">{detail.data?.name ?? 'loading'}</span>
      <button
        type="button"
        onClick={() =>
          void createMut.mutateAsync({
            input: {
              name: 'Hook Eq',
              mathValue: { type: 'stex', text: 'x=1' },
              description: '',
              author_uid: 'u1',
              variables: [],
            },
          })
        }
      >
        create
      </button>
      <button
        type="button"
        onClick={() =>
          void updateMut.mutateAsync({
            name: 'Quadratic Formula',
            mathValue: { type: 'stex', text: 'x=1' },
            description: '',
            author_uid: 'demo-user',
            variables: [],
          })
        }
      >
        update
      </button>
      <button type="button" onClick={() => void deleteMut.mutateAsync('non-existent')}>
        delete
      </button>
      <button
        type="button"
        onClick={() =>
          void likeMut.mutateAsync({
            id: 'quadratic-formula',
            uid: 'u1',
            currentlyLiked: false,
          })
        }
      >
        like
      </button>
      <button
        type="button"
        onClick={() =>
          void likeMut.mutateAsync({
            id: 'quadratic-formula',
            uid: 'u1',
            currentlyLiked: true,
          })
        }
      >
        unlike
      </button>
    </div>
  );
}

describe('useEquations hooks', () => {
  it('fetches list/detail and runs mutations', async () => {
    const user = userEvent.setup();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <EquationsProbe />
      </QueryClientProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId('detail')).toHaveTextContent('Quadratic Formula'),
    );
    expect(Number(screen.getByTestId('count').textContent)).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'create' }));
    await user.click(screen.getByRole('button', { name: 'update' }));
    await user.click(screen.getByRole('button', { name: 'like' }));
    await user.click(screen.getByRole('button', { name: 'unlike' }));
    await user.click(screen.getByRole('button', { name: 'delete' }));
  });
});
