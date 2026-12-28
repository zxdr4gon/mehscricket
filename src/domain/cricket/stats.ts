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
  totalRuns: number | null;
  /** Calculated: runs / dismissals (innings minus not-outs). */
  average: number | null;
  /** Calculated: runs x 100 / balls. */
  strikeRate: number | null;
  highestScore: number | null;
}

export function battingOverview(records: BattingRecord[]): BattingOverview {
  const totalRuns = sumOrNull(records.map((r) => numberOf(r.runs)));
  const highestScore = maxOrNull(records.map((r) => numberOf(r.highScore)));

  let averageRuns = 0;
  let dismissals = 0;
  let srRuns = 0;
  let srBalls = 0;
  for (const r of records) {
    const runs = numberOf(r.runs);
    const innings = numberOf(r.innings);
    const notOuts = numberOf(r.notOuts);
    if (runs !== null && innings !== null && notOuts !== null && notOuts <= innings) {
      averageRuns += runs;
      dismissals += innings - notOuts;
    }
    const balls = numberOf(r.balls);
    if (runs !== null && balls !== null && balls > 0) {
      srRuns += runs;
      srBalls += balls;
    }
  }

  return {
    totalRuns,
    average: dismissals > 0 ? averageRuns / dismissals : null,
    strikeRate: srBalls > 0 ? (srRuns * 100) / srBalls : null,
    highestScore,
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
  totalWickets: number | null;
  /** Calculated: runs conceded / wickets, over rows with both values. */
  average: number | null;
  /** Calculated: runs conceded x 6 / balls, over rows with both values. */
  economy: number | null;
  /** Calculated: balls / wickets, over rows with both values. */
  strikeRate: number | null;
}

export function bowlingOverview(records: BowlingRecord[]): BowlingOverview {
  const totalWickets = sumOrNull(records.map((r) => numberOf(r.wickets)));

  let avgRuns = 0;
  let avgWickets = 0;
  let ecoRuns = 0;
  let ecoBalls = 0;
  let srBalls = 0;
  let srWickets = 0;
  for (const r of records) {
    const runs = numberOf(r.runsConceded);
    const wickets = numberOf(r.wickets);
    const balls = numberOf(r.balls);
    if (runs !== null && wickets !== null) {
      avgRuns += runs;
      avgWickets += wickets;
    }
    if (runs !== null && balls !== null && balls > 0) {
      ecoRuns += runs;
      ecoBalls += balls;
    }
    if (balls !== null && wickets !== null) {
      srBalls += balls;
      srWickets += wickets;
    }
  }

  return {
    totalWickets,
    average: avgWickets > 0 ? avgRuns / avgWickets : null,
    economy: ecoBalls > 0 ? (ecoRuns * 6) / ecoBalls : null,
    strikeRate: srWickets > 0 ? srBalls / srWickets : null,
  };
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
