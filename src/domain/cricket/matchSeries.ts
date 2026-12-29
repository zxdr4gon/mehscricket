import type { MatchRecord } from '../../data/types';
import type { MatchResult } from './result';
import { valueOrNull } from './values';

/** One match in chronological order, for the homepage charts. Missing values are null, never 0. */
export interface MatchPoint {
  label: string;
  runsScored: number | null;
  runsConceded: number | null;
  wicketsTaken: number | null;
}

/** Oldest first. Matches without a date keep sheet order at the end. */
export function chronological(matches: readonly MatchRecord[]): MatchRecord[] {
  return [...matches].sort((a, b) => {
    if (a.date && b.date && a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.row - b.row;
  });
}

function shortLabel(match: MatchRecord): string {
  if (!match.date) return match.opponent ?? 'Match';
  const d = new Date(`${match.date}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Per-match team series. Runs scored and runs conceded come from the two score cells. Wickets
 * taken are the opponent's wickets from the opponent score (docs/04). Nothing is estimated.
 */
export function matchPoints(matches: readonly MatchRecord[]): MatchPoint[] {
  return chronological(matches).map((match) => ({
    label: shortLabel(match),
    runsScored: valueOrNull(match.score.runs),
    runsConceded: valueOrNull(match.opponentScore.runs),
    wicketsTaken: valueOrNull(match.opponentScore.wickets),
  }));
}

export interface ResultCount {
  label: string;
  count: number;
}

/** Counts of recorded results only. Blank or unrecognised results are not counted. */
export function resultCounts(matches: readonly MatchRecord[]): ResultCount[] {
  const counts = { 'Won': 0, 'Lost': 0, 'Tied': 0, 'No result': 0 };
  for (const match of matches) {
    if (match.result.kind !== 'value') continue;
    switch (match.result.value) {
      case 'WIN':
        counts.Won += 1;
        break;
      case 'LOSS':
        counts.Lost += 1;
        break;
      case 'TIE':
        counts.Tied += 1;
        break;
      case 'NO RESULT':
        counts['No result'] += 1;
        break;
    }
  }
  return Object.entries(counts).map(([label, count]) => ({ label, count }));
}

/** Newest or oldest first. Matches without a date stay at the end in sheet order. */
export function orderMatches(matches: readonly MatchRecord[], order: 'newest' | 'oldest'): MatchRecord[] {
  const ordered = chronological(matches);
  const dated = ordered.filter((m) => m.date !== null);
  const undated = ordered.filter((m) => m.date === null);
  return [...(order === 'newest' ? [...dated].reverse() : dated), ...undated];
}

/** Matches with the chosen recorded result. 'ALL' keeps every match, including blank results. */
export function filterByResult(matches: readonly MatchRecord[], filter: MatchResult | 'ALL'): MatchRecord[] {
  if (filter === 'ALL') return [...matches];
  return matches.filter((m) => m.result.kind === 'value' && m.result.value === filter);
}
