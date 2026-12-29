/** Primary navigation, in the order approved in the master specification. */
export const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/batting', label: 'Batting' },
  { path: '/bowling', label: 'Bowling' },
  { path: '/matches', label: 'Matches' },
  { path: '/players', label: 'Players' },
] as const;

/** Removes trailing slashes so "/batting/" and "/batting" are the same page. */
export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

/** Splits a navigation target into its normalised path and its query string ("?x=1" or ""). */
export function splitTarget(target: string): { path: string; search: string } {
  const at = target.indexOf('?');
  const pathname = at === -1 ? target : target.slice(0, at);
  const search = at === -1 ? '' : target.slice(at);
  return { path: normalizePath(pathname), search: search === '?' ? '' : search };
}

/** Match ID from "/matches/<id>", or null for any other path. */
export function matchIdFromPath(path: string): string | null {
  const found = path.match(/^\/matches\/([^/]+)$/);
  return found ? decodeURIComponent(found[1]) : null;
}

/** A nav item is current on its own page and on pages beneath it (e.g. /matches/<id>). */
export function isSectionActive(itemPath: string, currentPath: string): boolean {
  if (itemPath === '/') return currentPath === '/';
  return currentPath === itemPath || currentPath.startsWith(`${itemPath}/`);
}
