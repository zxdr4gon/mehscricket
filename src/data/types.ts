import type { MatchResult } from '../domain/cricket/result';
import type { ScoreParts } from '../domain/cricket/score';
import type { ParsedValue } from '../domain/cricket/values';

/** Raw CSV text for the three sources of one season. */
export interface SourceTexts {
  batting: string;
  bowling: string;
  matches: string;
}

export type SheetName = 'batting' | 'bowling' | 'matches';

/** A non-fatal problem found in one cell or row. Shown in development diagnostics only. */
export interface DataIssue {
  sheet: SheetName;
  row: number;
  column: string;
  message: string;
}

export interface BattingRecord {
  row: number;
  player: string;
  matches: ParsedValue<number>;
  innings: ParsedValue<number>;
  runs: ParsedValue<number>;
  balls: ParsedValue<number>;
  strikeRate: ParsedValue<number>;
  average: ParsedValue<number>;
  notOuts: ParsedValue<number>;
  fours: ParsedValue<number>;
  sixes: ParsedValue<number>;
  tens: ParsedValue<number>;
  highScore: ParsedValue<number>;
  catches: ParsedValue<number>;
  /** Valid http(s) photo URL, or null (the UI then shows an initials avatar). */
  photoUrl: string | null;
}

export interface BowlingRecord {
  row: number;
  player: string;
  matches: ParsedValue<number>;
  innings: ParsedValue<number>;
  wickets: ParsedValue<number>;
  /** Total legal balls; `text` is the source overs notation (e.g. "6.2"). */
  balls: ParsedValue<number>;
  overs: ParsedValue<number>;
  runsConceded: ParsedValue<number>;
  economy: ParsedValue<number>;
  average: ParsedValue<number>;
  strikeRate: ParsedValue<number>;
}

/**
 * MatchHistory row. The Notes column is deliberately absent: it is never mapped.
 */
export interface MatchRecord {
  row: number;
  /** YYYY-MM-DD, or null when missing/invalid. */
  date: string | null;
  opponent: string | null;
  result: ParsedValue<MatchResult>;
  score: ScoreParts;
  /** Total legal balls for our innings. */
  overs: ParsedValue<number>;
  opponentScore: ScoreParts;
  /** Total legal balls for the opponent's innings. */
  opponentOvers: ParsedValue<number>;
}

export interface SeasonDataset {
  seasonId: string;
  batting: BattingRecord[];
  bowling: BowlingRecord[];
  matches: MatchRecord[];
  issues: DataIssue[];
  /** ISO timestamp of when this dataset was built. */
  loadedAt: string;
}
