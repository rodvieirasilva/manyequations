import { describe, it, expect } from 'vitest';
import { formatBuildTime, getCommitUrl, getReleaseUrl } from './version';

describe('version helpers', () => {
  it('builds GitHub commit and release URLs', () => {
    expect(getCommitUrl()).toContain('https://github.com/rodvieirasilva/manyequations');
    expect(getReleaseUrl()).toContain('/releases/tag/');
  });

  it('formats ISO build timestamps cleanly', () => {
    expect(formatBuildTime('2026-12-04T15:30:00.000Z')).toBe('2026-12-04 15:30 UTC');
    expect(formatBuildTime('')).toBe('dev');
    expect(formatBuildTime('not-a-date')).toBe('not-a-date');
  });
});
