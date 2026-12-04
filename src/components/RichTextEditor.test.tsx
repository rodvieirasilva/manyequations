import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RichTextEditor } from './RichTextEditor';

describe('RichTextEditor', () => {
  it('renders toolbar actions and toggles formatting', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RichTextEditor value="<p>Hello</p>" onChange={onChange} testId="rte" />);

    expect(screen.getByTestId('rte')).toBeInTheDocument();
    for (const label of ['Bold', 'Italic', 'Code', 'Bullet list', 'Ordered list', 'Undo', 'Redo']) {
      await user.click(screen.getByRole('button', { name: label }));
    }
  });
});
