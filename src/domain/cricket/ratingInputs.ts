import type { BattingRecord, BowlingRecord } from '../../data/types';
import { rateAttributes, type BattingFigures, type BowlingFigures, type RatingResult } from './rating';
import { valueOrNull, type ParsedValue } from './values';

/** Sheet record → figures. Blank, "-" and invalid cells all become null (missing). */
export function battingFiguresFrom(row: BattingRecord | null): BattingFigures | null {
  if (!row) return null;
  return {
    innings: valueOrNull(row.innings),
    notOuts: valueOrNull(row.notOuts),
    runs: valueOrNull(row.runs),
    balls: valueOrNull(row.balls),
    strikeRate: valueOrNull(row.strikeRate),
    average: valueOrNull(row.average),
    sixes: valueOrNull(row.sixes),
  };
}

export function bowlingFiguresFrom(row: BowlingRecord | null): BowlingFigures | null {
  if (!row) return null;
  return {
    wickets: valueOrNull(row.wickets),
    balls: valueOrNull(row.balls),
    runs: valueOrNull(row.runsConceded),
    economy: valueOrNull(row.economy),
  };
}

/** Internal flags for cells the sheet marks as invalid. Never shown on the website. */
function invalidCells(cells: Record<string, ParsedValue<number>>): string[] {
  return Object.entries(cells)
    .filter(([, cell]) => cell.kind === 'invalid')
    .map(([name]) => `cell:${name}`);
}

/** Rating for a player's sheet rows. Either row may be null. */
export function rateSheetRows(batting: BattingRecord | null, bowling: BowlingRecord | null): RatingResult {
  const result = rateAttributes(battingFiguresFrom(batting), bowlingFiguresFrom(bowling));
  const cellFlags = [
    ...(batting ? invalidCells({ innings: batting.innings, notOuts: batting.notOuts, runs: batting.runs, balls: batting.balls, strikeRate: batting.strikeRate, average: batting.average, sixes: batting.sixes }) : []),
    ...(bowling ? invalidCells({ wickets: bowling.wickets, balls: bowling.balls, runsConceded: bowling.runsConceded, economy: bowling.economy }) : []),
  ];
  return { attributes: result.attributes, flags: [...result.flags, ...cellFlags] };
}

/**
 * Parses typed text into a number. Empty or unusable text is null (missing). Overs use cricket
 * notation (for example 3.2 is 3 overs and 2 balls) and convert to a ball count.
 */
export function parseTypedNumber(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

export function parseTypedBalls(oversText: string): number | null {
  const trimmed = oversText.trim();
  if (trimmed === '') return null;
  const match = /^(\d+)(?:\.([0-5]))?$/.exec(trimmed);
  if (!match) return null;
  return Number(match[1]) * 6 + Number(match[2] ?? 0);
}
