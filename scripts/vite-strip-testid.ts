import type { Plugin } from 'vite';

/**
 * Strips `data-testid` attributes (including template literals with nested `{...}`)
 * from JSX/TSX source files during production builds unless `VITE_KEEP_TESTIDS=true`.
 */
function stripTestIdsFromCode(code: string): string {
  // First strip simple quoted attributes: data-testid="..." or data-testid='...'
  let result = code.replace(/\s+data-testid=(?:"[^"]*"|'[^']*')/g, '');

  // Then strip brace-delimited expressions: data-testid={...} with balanced brace counting
  const marker = 'data-testid={';
  let idx = result.indexOf(marker);
  while (idx !== -1) {
    let start = idx;
    while (start > 0 && /\s/.test(result[start - 1])) {
      start -= 1;
    }
    let depth = 1;
    let cursor = idx + marker.length;
    while (cursor < result.length && depth > 0) {
      const ch = result[cursor];
      if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      cursor += 1;
    }
    if (depth === 0) {
      result = result.slice(0, start) + result.slice(cursor);
      idx = result.indexOf(marker, start);
    } else {
      break;
    }
  }

  return result;
}

export function stripTestIdPlugin(): Plugin {
  return {
    name: 'strip-data-testid',
    enforce: 'pre',
    apply: 'build',
    transform(code: string, id: string) {
      if (process.env.VITE_KEEP_TESTIDS === 'true') {
        return null;
      }
      const cleanId = id.split('?')[0];
      if (!/\.(tsx|jsx)$/.test(cleanId) || cleanId.includes('node_modules')) {
        return null;
      }
      if (!code.includes('data-testid')) {
        return null;
      }

      return { code: stripTestIdsFromCode(code), map: null };
    },
  };
}
