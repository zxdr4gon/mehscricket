import type { MatchRecord } from '../../data/types';

/** Lowercase ASCII slug: "Lake Park" -> "lake-park", "St. John's" -> "st-john-s". */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Date plus opponent, the part of a match ID shared across seasons. */
export function matchBaseKey(match: MatchRecord): string {
  return `${match.date ?? 'undated'}-${slugify(match.opponent ?? 'unknown-opponent')}`;
}

/**
 * Stable URL ID per match in one season: date plus opponent slug. If two rows share the same
 * base key, later rows (in sheet order) get "-2", "-3", and so on.
 */
export function matchIdsByRow(matches: readonly MatchRecord[]): Map<number, string> {
  const ordered = [...matches].sort((a, b) => a.row - b.row);
  const seen = new Map<string, number>();
  const ids = new Map<number, string>();
  for (const match of ordered) {
    const base = matchBaseKey(match);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    ids.set(match.row, n === 1 ? base : `${base}-${n}`);
  }
  return ids;
}

/** Finds the match with this ID in one season, or null. */
export function findMatchById(matches: readonly MatchRecord[], id: string): MatchRecord | null {
  const ids = matchIdsByRow(matches);
  for (const match of matches) {
    if (ids.get(match.row) === id) return match;
  }
  return null;
}
