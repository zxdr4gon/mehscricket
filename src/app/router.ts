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
