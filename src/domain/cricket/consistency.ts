import type { BattingRecord, BowlingRecord } from '../../data/types';
import type { ParsedValue } from './values';

/**
 * Consistency checks on the spreadsheet's PRECOMPUTED statistics.
 * These only REPORT possible inconsistencies for debugging. They never change a value
 * (docs/06: spreadsheet values are authoritative and are displayed as supplied).
 * Sheet values are rounded to 2 decimals, so differences up to 0.01 are tolerated.
 */

export interface ConsistencyNote {
  sheet: 'batting' | 'bowling';
  row: number;
  player: string;
  check: string;
  detail: string;
}

const TOLERANCE = 0.011;

function numberOf(parsed: ParsedValue<number>): number | null {
  return parsed.kind === 'value' ? parsed.value : null;
}

function mismatch(expected: number, actual: number): boolean {
  return Math.abs(expected - actual) > TOLERANCE;
}

export function battingConsistency(record: BattingRecord): ConsistencyNote[] {
  const notes: ConsistencyNote[] = [];
  const base = { sheet: 'batting' as const, row: record.row, player: record.player };
  const runs = numberOf(record.runs);
  const balls = numberOf(record.balls);
  const strikeRate = numberOf(record.strikeRate);
  const innings = numberOf(record.innings);
  const notOuts = numberOf(record.notOuts);
  const average = numberOf(record.average);

  if (runs !== null && balls !== null && balls > 0 && strikeRate !== null) {
    const expected = (runs / balls) * 100;
    if (mismatch(expected, strikeRate)) {
      notes.push({ ...base, check: 'S/R', detail: `sheet ${strikeRate}, runs/balls gives ${expected.toFixed(2)}` });
    }
  }

  if (runs !== null && innings !== null && notOuts !== null) {
    const dismissals = innings - notOuts;
    if (dismissals > 0 && average !== null) {
      const expected = runs / dismissals;
      if (mismatch(expected, average)) {
        notes.push({ ...base, check: 'Ave', detail: `sheet ${average}, runs/dismissals gives ${expected.toFixed(2)}` });
      }
    }
    if (dismissals === 0 && average !== null) {
      notes.push({ ...base, check: 'Ave', detail: `average ${average} shown although never dismissed (expected "-")` });
    }
  }
  return notes;
}

export function bowlingConsistency(record: BowlingRecord): ConsistencyNote[] {
  const notes: ConsistencyNote[] = [];
  const base = { sheet: 'bowling' as const, row: record.row, player: record.player };
  const runs = numberOf(record.runsConceded);
  const balls = numberOf(record.balls);
  const wickets = numberOf(record.wickets);
  const economy = numberOf(record.economy);
  const average = numberOf(record.average);
  const strikeRate = numberOf(record.strikeRate);

  if (runs !== null && balls !== null && balls > 0 && economy !== null) {
    const expected = runs / (balls / 6);
    if (mismatch(expected, economy)) {
      notes.push({ ...base, check: 'Economy', detail: `sheet ${economy}, runs/overs gives ${expected.toFixed(2)}` });
    }
  }

  if (wickets !== null && wickets > 0) {
    if (runs !== null && average !== null && mismatch(runs / wickets, average)) {
      notes.push({ ...base, check: 'Ave', detail: `sheet ${average}, runs/wickets gives ${(runs / wickets).toFixed(2)}` });
    }
    if (balls !== null && strikeRate !== null && mismatch(balls / wickets, strikeRate)) {
      notes.push({ ...base, check: 'S/R', detail: `sheet ${strikeRate}, balls/wickets gives ${(balls / wickets).toFixed(2)}` });
    }
  } else if (wickets === 0 && (average !== null || strikeRate !== null)) {
    notes.push({ ...base, check: 'Ave/S/R', detail: 'average or strike rate shown with zero wickets (expected "-")' });
  }
  return notes;
}
