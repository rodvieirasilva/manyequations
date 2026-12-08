import { useMemo } from 'react';
import katex from 'katex';
import type { MathValue } from '@/types/equation';
import { sanitizeHtml } from '@/lib/sanitize';

interface MathDisplayProps {
  value?: MathValue | null;
  inline?: boolean;
  className?: string;
}

function stripDelimiters(raw: string, forceInline: boolean): { tex: string; displayMode: boolean } {
  const trimmed = raw.trim();
  if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4) {
    return { tex: trimmed.slice(2, -2).trim(), displayMode: !forceInline };
  }
  if (trimmed.startsWith('\\[') && trimmed.endsWith('\\]') && trimmed.length >= 4) {
    return { tex: trimmed.slice(2, -2).trim(), displayMode: !forceInline };
  }
  if (trimmed.startsWith('$') && trimmed.endsWith('$') && trimmed.length >= 2) {
    return { tex: trimmed.slice(1, -1).trim(), displayMode: false };
  }
  if (trimmed.startsWith('\\(') && trimmed.endsWith('\\)') && trimmed.length >= 4) {
    return { tex: trimmed.slice(2, -2).trim(), displayMode: false };
  }
  return { tex: trimmed, displayMode: !forceInline };
}

export function MathDisplay({ value, inline = false, className = '' }: MathDisplayProps) {
  const html = useMemo(() => {
    if (!value?.text) return '';
    if (value.type === 'html') {
      return sanitizeHtml(value.text);
    }
    const { tex, displayMode } = stripDelimiters(value.text, inline);
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  }, [value, inline]);

  if (!html) return null;

  return (
    <div
      data-testid="math-display"
      className={`${
        inline
          ? 'inline-flex items-center leading-none'
          : 'w-full max-w-full overflow-x-auto overflow-y-hidden py-1.5 text-center'
      } ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
