import { describe, it, expect } from 'vitest';
import { sanitizeHtml, stripHtml } from './sanitize';

describe('sanitizeHtml & stripHtml', () => {
  it('removes script tags and dangerous event handlers', () => {
    const dirty = '<p onclick="alert(1)">Hello</p><script>alert(2)</script>';
    const clean = sanitizeHtml(dirty);
    expect(clean).toBe('<p>Hello</p>');
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('onclick');
  });

  it('strips HTML tags to plain text', () => {
    expect(stripHtml('<p><strong>Kinetic</strong> energy</p>')).toBe('Kinetic energy');
    expect(stripHtml('')).toBe('');
  });
});
