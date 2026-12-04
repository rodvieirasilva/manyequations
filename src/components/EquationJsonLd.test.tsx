import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { EquationJsonLd } from './EquationJsonLd';

describe('EquationJsonLd', () => {
  it('renders application/ld+json script tag', () => {
    const { container } = render(
      <EquationJsonLd
        equation={{
          id: 'eq-1',
          name: 'Test',
          mathValue: { type: 'stex', text: 'x=1' },
          description: 'desc',
          author_uid: 'u1',
          variables: [],
        }}
      />,
    );
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script?.textContent).toContain('MathSolver');
  });
});
