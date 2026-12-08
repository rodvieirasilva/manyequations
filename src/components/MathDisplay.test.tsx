import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MathDisplay } from './MathDisplay';

describe('MathDisplay', () => {
  it('renders sTeX with KaTeX and strips delimiters', () => {
    const { rerender } = render(<MathDisplay value={{ type: 'stex', text: '$$E = mc^2$$' }} />);
    expect(screen.getByTestId('math-display').innerHTML).toContain('katex');

    rerender(<MathDisplay value={{ type: 'stex', text: '\\[a^2 + b^2 = c^2\\]' }} />);
    expect(screen.getByTestId('math-display').innerHTML).toContain('katex');

    rerender(<MathDisplay value={{ type: 'stex', text: '$x + y$' }} />);
    expect(screen.getByTestId('math-display').innerHTML).toContain('katex');

    rerender(<MathDisplay value={{ type: 'stex', text: '\\(x - y\\)' }} />);
    expect(screen.getByTestId('math-display').innerHTML).toContain('katex');

    rerender(<MathDisplay value={{ type: 'stex', text: 'q_1' }} inline />);
    expect(screen.getByTestId('math-display')).not.toHaveClass('overflow-x-auto');
  });

  it('sanitizes HTML math values', () => {
    render(
      <MathDisplay value={{ type: 'html', text: '<span>x + 1</span><script>bad()</script>' }} />,
    );
    const el = screen.getByTestId('math-display');
    expect(el.innerHTML).toContain('<span>x + 1</span>');
    expect(el.innerHTML).not.toContain('script');
  });

  it('renders nothing when value is empty', () => {
    const { container } = render(<MathDisplay value={null} />);
    expect(container.firstChild).toBeNull();
  });
});
