import type { BattingRecord, BowlingRecord } from '../../data/types';
import type { ParsedValue } from './values';

/**
 * Season-level statistics for the Batting and Bowling pages (docs/06, docs/04).
 *
 * Rules:
 * - Values shown per player come from the spreadsheet and are never recalculated here.
 * - Team-level figures (e.g. team batting average) are calculated from table rows. Only rows
 *   where every needed input is a valid number are used. The UI labels them "calculated".
 * - Blank, "-" and invalid values are never treated as zero. They are excluded from sums and
 *   leaderboards, so they never produce a fabricated number.
 */

export const LEADERBOARD_SIZE = 5;

/** A value that can be shown to visitors: the number for ranking, the source text for display. */
export interface Measure {
  value: number;
  text: string;
}

/**
 * Optional qualification rules. Intentionally empty at launch (docs/06): every player with
 * applicable values is eligible. Kept as a hook so thresholds can be added later.
 */
export type QualifyRow<T> = (row: T) => boolean;

export function measureOf(cell: ParsedValue<number>): Measure | null {
  return cell.kind === 'value' ? { value: cell.value, text: cell.text } : null;
}

function numberOf(cell: ParsedValue<number>): number | null {
  return cell.kind === 'value' ? cell.value : null;
}

function sumOrNull(values: (number | null)[]): number | null {
  let total = 0;
  let count = 0;
  for (const v of values) {
    if (v !== null) {
      total += v;
      count += 1;
    }
  }
  return count > 0 ? total : null;
}

function maxOrNull(values: (number | null)[]): number | null {
  const present = values.filter((v): v is number => v !== null);
  return present.length > 0 ? Math.max(...present) : null;
}

// ---------------------------------------------------------------------------
// Batting
// ---------------------------------------------------------------------------

export interface BattingOverview {
  /** Sum of player runs. Blank cells are left out of the sum, never counted as zero. */
  totalRuns: number | null;
  /** Highest individual score. */
  highestScore: number | null;
}

/**
 * Team-level batting totals. Team average and strike rate are deliberately NOT calculated:
 * the source does not provide a valid aggregate for them, and averaging player averages would
 * be misleading (owner decision, 2026-12-28).
 */
export function battingOverview(records: BattingRecord[]): BattingOverview {
  return {
    totalRuns: sumOrNull(records.map((r) => numberOf(r.runs))),
    highestScore: maxOrNull(records.map((r) => numberOf(r.highScore))),
  };
}

/**
 * Boundaries leaderboard: fours plus sixes. The 10s column is deliberately excluded because its
 * meaning is not yet confirmed (docs/06). A player needs both values to be ranked: a blank cell
 * means unavailable, not zero.
 */
export function foursAndSixes(record: BattingRecord): Measure | null {
  const fours = numberOf(record.fours);
  const sixes = numberOf(record.sixes);
  if (fours === null || sixes === null) return null;
  const total = fours + sixes;
  return { value: total, text: String(total) };
}

// ---------------------------------------------------------------------------
// Bowling
// ---------------------------------------------------------------------------

export interface BowlingOverview {
  /** Sum of player wickets. Blank cells are left out of the sum, never counted as zero. */
  totalWickets: number | null;
}

/**
 * Team-level bowling totals. Team average, economy and strike rate are not calculated, for the
 * same reason as batting (owner decision, 2026-12-28).
 */
export function bowlingOverview(records: BowlingRecord[]): BowlingOverview {
  return { totalWickets: sumOrNull(records.map((r) => numberOf(r.wickets))) };
}

// ---------------------------------------------------------------------------
// Leaderboards
// ---------------------------------------------------------------------------

export type Direction = 'high' | 'low';

export interface LeaderboardEntry {
  player: string;
  text: string;
  value: number;
}

/**
 * Top players for one metric. Players without a valid value are left out entirely, so missing
 * values never appear at the top. Ties are ordered by name.
 */
export function leaderboard<T extends { player: string }>(
  rows: T[],
  measure: (row: T) => Measure | null,
  direction: Direction,
  options: { limit?: number; qualifies?: QualifyRow<T> } = {},
): LeaderboardEntry[] {
  const limit = options.limit ?? LEADERBOARD_SIZE;
  const entries: LeaderboardEntry[] = [];
  for (const row of rows) {
    if (options.qualifies && !options.qualifies(row)) continue;
    const m = measure(row);
    if (m === null) continue;
    entries.push({ player: row.player, text: m.text, value: m.value });
  }
  entries.sort((a, b) => {
    const diff = direction === 'high' ? b.value - a.value : a.value - b.value;
    return diff !== 0 ? diff : a.player.localeCompare(b.player);
  });
  return entries.slice(0, limit);
}
