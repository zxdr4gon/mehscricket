import type { MatchRecord } from '../../data/types';

/**
 * Newest-first ordering for match cards. Dates are used exactly as supplied.
 * No season date ranges are enforced and no matches are hidden or corrected (owner decision).
 * Matches with a missing date sort last. Matches on the same date keep their sheet order.
 */
export function sortMatchesNewestFirst(matches: readonly MatchRecord[]): MatchRecord[] {
  return [...matches].sort((a, b) => {
    if (a.date === b.date) return 0;
    if (a.date === null) return 1;
    if (b.date === null) return -1;
    return a.date < b.date ? 1 : -1;
  });
}
