import type { MatchRecord } from '../../data/types';
import { matchBaseKey } from './matchIds';
import { displayValue } from './values';

/** The same match as recorded in another season's sheet. */
export interface MatchConflict {
  otherSeasonId: string;
  other: MatchRecord;
  /** Fields that differ, in plain words, e.g. "Result", "Score". */
  differences: string[];
}

/** Recorded fields as they appear on the sheet (blank, "-", invalid, values all kept distinct). */
export function recordedFields(match: MatchRecord): Record<string, string> {
  return {
    Result: match.result.kind === 'value' ? match.result.value : displayValue(match.result),
    Score: match.score.text,
    Overs: displayValue(match.overs),
    'Opponent score': match.opponentScore.text,
    'Opponent overs': displayValue(match.opponentOvers),
  };
}

/** Pairs the same match across two seasons by date and opponent, in sheet order. */
function keyed(matches: readonly MatchRecord[]): Map<string, MatchRecord> {
  const ordered = [...matches].sort((a, b) => a.row - b.row);
  const seen = new Map<string, number>();
  const map = new Map<string, MatchRecord>();
  for (const match of ordered) {
    const base = matchBaseKey(match);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    map.set(`${base}#${n}`, match);
  }
  return map;
}

/**
 * For each match in this season that the other season also records, lists where the two sheets
 * disagree. Nothing is chosen or changed; each season keeps its own figures. Matches that only
 * one season records have no conflict.
 */
export function matchConflicts(
  ours: readonly MatchRecord[],
  theirs: readonly MatchRecord[],
  otherSeasonId: string,
): Map<number, MatchConflict> {
  const theirsByKey = keyed(theirs);
  const oursOrdered = [...ours].sort((a, b) => a.row - b.row);
  const seen = new Map<string, number>();
  const conflicts = new Map<number, MatchConflict>();

  for (const match of oursOrdered) {
    const base = matchBaseKey(match);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    const other = theirsByKey.get(`${base}#${n}`);
    if (!other) continue;

    const a = recordedFields(match);
    const b = recordedFields(other);
    const differences = Object.keys(a).filter((label) => a[label] !== b[label]);
    if (differences.length > 0) {
      conflicts.set(match.row, { otherSeasonId, other, differences });
    }
  }
  return conflicts;
}
