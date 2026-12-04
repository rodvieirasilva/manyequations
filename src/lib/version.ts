export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0';
const GIT_COMMIT = typeof __GIT_COMMIT__ !== 'undefined' ? __GIT_COMMIT__ : 'unknown';
export const GIT_COMMIT_SHORT =
  typeof __GIT_COMMIT_SHORT__ !== 'undefined' ? __GIT_COMMIT_SHORT__ : 'unknown';
const BUILD_TIME = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : '';
const REPO_URL =
  typeof __REPO_URL__ !== 'undefined'
    ? __REPO_URL__
    : 'https://github.com/rodvieirasilva/manyequations';

export function getCommitUrl(): string {
  if (!GIT_COMMIT || GIT_COMMIT === 'unknown') {
    return REPO_URL;
  }
  return `${REPO_URL}/commit/${GIT_COMMIT}`;
}

export function getReleaseUrl(): string {
  return `${REPO_URL}/releases/tag/${APP_VERSION}`;
}

export function formatBuildTime(iso = BUILD_TIME): string {
  if (!iso) return 'dev';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}
