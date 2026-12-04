import DOMPurify from 'dompurify';

/**
 * Sanitizes HTML strings before rendering via `dangerouslySetInnerHTML`.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
  });
}

/**
 * Strips HTML tags to produce plain text for search indexing and card previews.
 */
export function stripHtml(html: string): string {
  if (!html) return '';
  return sanitizeHtml(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[\/?lang(?:[=:][^\]]+)?\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
