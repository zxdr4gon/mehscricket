/**
 * REAL-DATA FIXTURE TESTS.
 * The CSVs in ./fixtures/real are the actual published sheet contents (copied unchanged).
 * Expected values below were checked by hand against the CSV text, not taken from parser output.
 * Known data anomalies are asserted AS THEY ARE IN THE SHEET: they are reported to the owner and
 * must NOT be "fixed" in code. When the owner corrects the sheet, update the matching test.
 */
import { describe, expect, it } from 'vitest';
import batting2526 from './../fixtures/real/batting-2025-26.csv?raw';
import bowling2526 from './../fixtures/real/bowling-2025-26.csv?raw';
import matches2526 from './../fixtures/real/matches-2025-26.csv?raw';
import batting2627 from './../fixtures/real/batting-2026-27.csv?raw';
import bowling2627 from './../fixtures/real/bowling-2026-27.csv?raw';
import matches2627 from './../fixtures/real/matches-2026-27.csv?raw';
import { battingConsistency, bowlingConsistency } from '../../domain/cricket/consistency';
import type { DataIssue } from '../types';
import { parseBattingSheet, parseBowlingSheet, parseMatchesSheet } from './parseSeason';

function byPlayer<T extends { player: string }>(records: T[], name: string): T {
  const found = records.find((r) => r.player === name);
  if (!found) throw new Error(`player not found: ${name}`);
  return found;
}

function byDate<T extends { date: string | null }>(records: T[], date: string): T[] {
  return records.filter((r) => r.date === date);
}

describe('real published CSVs: record counts and validation', () => {
  it.each([
    ['batting 2025-26', () => parseBattingSheet(batting2526, []), 13],
    ['bowling 2025-26', () => parseBowlingSheet(bowling2526, []), 10],
    ['matches 2025-26', () => parseMatchesSheet(matches2526, []), 5],
    ['batting 2026-27', () => parseBattingSheet(batting2627, []), 4],
    ['bowling 2026-27', () => parseBowlingSheet(bowling2627, []), 4],
    ['matches 2026-27', () => parseMatchesSheet(matches2627, []), 2],
  ])('%s parses the expected number of records', (_name, parse, count) => {
    expect(parse()).toHaveLength(count);
  });

  it('reports no validation issues for any real sheet', () => {
    const issues: DataIssue[] = [];
    parseBattingSheet(batting2526, issues);
    parseBowlingSheet(bowling2526, issues);
    parseMatchesSheet(matches2526, issues);
    parseBattingSheet(batting2627, issues);
    parseBowlingSheet(bowling2627, issues);
    parseMatchesSheet(matches2627, issues);
    expect(issues).toEqual([]);
  });

  it('finds no precomputed-statistic inconsistencies in the real data', () => {
    const batting = [...parseBattingSheet(batting2526, []), ...parseBattingSheet(batting2627, [])];
    const bowling = [...parseBowlingSheet(bowling2526, []), ...parseBowlingSheet(bowling2627, [])];
    expect(batting.flatMap(battingConsistency)).toEqual([]);
    expect(bowling.flatMap(bowlingConsistency)).toEqual([]);
  });
});

describe('real batting values (2025-26)', () => {
  const records = parseBattingSheet(batting2526, []);

  it('keeps the sheet values for a full batting row', () => {
    const aakif = byPlayer(records, 'Aakif');
    expect(aakif).toMatchObject({ row: 5 });
    expect(aakif.matches).toMatchObject({ kind: 'value', value: 6 });
    expect(aakif.runs).toMatchObject({ kind: 'value', value: 50 });
    expect(aakif.strikeRate).toMatchObject({ kind: 'value', value: 100, text: '100.00' });
    expect(aakif.average).toMatchObject({ kind: 'value', text: '8.33' });
    expect(aakif.highScore).toMatchObject({ kind: 'value', value: 21 });
    expect(aakif.photoUrl).toMatch(/^https:\/\//);
  });

  it('shows a dash average for a player who was never dismissed', () => {
    const anas = byPlayer(records, 'Anas');
    expect(anas.notOuts).toMatchObject({ kind: 'value', value: 1 });
    expect(anas.average).toEqual({ kind: 'dash' });
  });

  it('keeps blank boundary cells blank, not zero', () => {
    const abdul = byPlayer(records, 'Abdul Rahman');
    expect(abdul.fours).toEqual({ kind: 'blank' });
    expect(abdul.sixes).toMatchObject({ kind: 'value', value: 1 });
  });

  it('removes trailing spaces from player names', () => {
    expect(records.some((r) => r.player === 'Eshan')).toBe(true);
    expect(records.some((r) => r.player === 'Murtuza')).toBe(true);
  });

  it('treats an empty Photo cell as no photo', () => {
    expect(byPlayer(records, 'Zayed').photoUrl).toBeNull();
  });

  // KNOWN DATA ANOMALY (owner informed): Kris has 7 runs in 1 innings, but the HS cell is blank.
  // Asserted as found in the sheet. Do not infer the value.
  it('KNOWN ANOMALY: Kris HS cell is blank in the sheet', () => {
    expect(byPlayer(records, 'Kris').highScore).toEqual({ kind: 'blank' });
  });
});

describe('real bowling values', () => {
  const records2526 = parseBowlingSheet(bowling2526, []);
  const records2627 = parseBowlingSheet(bowling2627, []);

  it('reads overs notation into balls and keeps the source text', () => {
    const aakif = byPlayer(records2526, 'Aakif');
    expect(aakif.overs).toMatchObject({ kind: 'value', value: 66, text: '11.0' });
    expect(aakif.balls).toMatchObject({ kind: 'value', value: 66 });
    expect(aakif.economy).toMatchObject({ kind: 'value', text: '9.18' });

    const sameer = byPlayer(records2526, 'Sameer');
    expect(sameer.overs).toMatchObject({ kind: 'value', value: 60, text: '10.0' });

    const zayed = byPlayer(records2526, 'Zayed');
    expect(zayed.overs).toMatchObject({ kind: 'value', value: 26, text: '4.2' });
  });

  it('shows dashes, not zero averages, for a bowler with no wickets', () => {
    const zayed = byPlayer(records2526, 'Zayed');
    expect(zayed.wickets).toMatchObject({ kind: 'value', value: 0 });
    expect(zayed.average).toEqual({ kind: 'dash' });
    expect(zayed.strikeRate).toEqual({ kind: 'dash' });
  });

  it('keeps blank bowling figures for a player who did not bowl', () => {
    const anas = byPlayer(records2526, 'Anas');
    expect(anas.wickets).toEqual({ kind: 'blank' });
    expect(anas.overs).toEqual({ kind: 'dash' });
  });

  it('reads the 2026-27 overs 6.2 as 38 balls', () => {
    const zain = byPlayer(records2627, 'Zain');
    expect(zain.overs).toMatchObject({ kind: 'value', value: 38, text: '6.2' });
    expect(zain.wickets).toMatchObject({ kind: 'value', value: 9 });
    expect(zain.runsConceded).toMatchObject({ kind: 'value', value: 23 });
  });
});

describe('real batting values (2026-27)', () => {
  it('reads the leading batting row', () => {
    const zain = byPlayer(parseBattingSheet(batting2627, []), 'Zain');
    expect(zain.runs).toMatchObject({ kind: 'value', value: 67 });
    expect(zain.balls).toMatchObject({ kind: 'value', value: 43 });
    expect(zain.strikeRate).toMatchObject({ kind: 'value', text: '155.81' });
    expect(zain.average).toMatchObject({ kind: 'value', text: '67.00' });
    expect(zain.notOuts).toMatchObject({ kind: 'value', value: 2 });
    expect(zain.highScore).toMatchObject({ kind: 'value', value: 35 });
    expect(zain.photoUrl).toBeNull();
  });
});

describe('real MatchHistory values', () => {
  const m2526 = parseMatchesSheet(matches2526, []);
  const m2627 = parseMatchesSheet(matches2627, []);

  it('maps the sheet Result field, never inferring it from scores', () => {
    const lakeParkMarch = byDate(m2627, '2026-03-23')[0];
    expect(lakeParkMarch.result).toMatchObject({ kind: 'value', value: 'WIN' });
    expect(lakeParkMarch.score.runs).toMatchObject({ kind: 'value', value: 45 });
    expect(lakeParkMarch.opponentScore.wickets).toMatchObject({ kind: 'value', value: 10 });
  });

  it('reads overs 9.2 as 56 balls', () => {
    const lakePark = byDate(m2526, '2026-03-23')[0];
    expect(lakePark.overs).toMatchObject({ kind: 'value', value: 56, text: '9.2' });
  });

  it('never reads the Notes column (Home/Away text is not in any record)', () => {
    for (const records of [m2526, m2627]) {
      const json = JSON.stringify(records);
      expect(json).not.toContain('Home');
      expect(json).not.toContain('Away');
    }
  });

  // KNOWN DATA ANOMALY (owner informed): the same two matches appear in both MatchHistory tabs
  // with different results and scores. Asserted as found. Do not reconcile in code.
  it('KNOWN ANOMALY: Niles West 2026-11-07 differs between the two tabs', () => {
    expect(byDate(m2526, '2026-11-07')[0].result).toMatchObject({ value: 'LOSS' });
    expect(byDate(m2627, '2026-11-07')[0].result).toMatchObject({ value: 'WIN' });
  });

  it('KNOWN ANOMALY: Lake Park 2026-03-23 differs between the two tabs', () => {
    expect(byDate(m2526, '2026-03-23')[0].result).toMatchObject({ value: 'LOSS' });
    expect(byDate(m2627, '2026-03-23')[0].result).toMatchObject({ value: 'WIN' });
  });

  // POSSIBLE ANOMALY (owner to check): 55/5 in 8.2 overs beats 54/4 in 10 overs, yet the sheet says LOST.
  // This may be a rain/DLS result. Asserted as found.
  it('POSSIBLE ANOMALY: Lake Park 2026-04-20 result is LOSS although runs are 55 v 54', () => {
    const match = byDate(m2526, '2026-04-20').find((m) => m.opponent === 'Lake Park');
    expect(match?.result).toMatchObject({ value: 'LOSS' });
    expect(match?.score.runs).toMatchObject({ value: 55 });
    expect(match?.opponentScore.runs).toMatchObject({ value: 54 });
  });

  it('keeps every 2025-26 date exactly as supplied (no range enforcement)', () => {
    const dates = m2526.map((m) => m.date).sort();
    expect(dates).toEqual(['2026-03-23', '2026-03-31', '2026-04-20', '2026-04-20', '2026-11-07']);
  });
});
