import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import { parseBattingSheet, parseBowlingSheet } from '../../data/parsing/parseSeason';
import type { BattingRecord } from '../../data/types';
import {
  battingOverview,
  bowlingOverview,
  foursAndSixes,
  leaderboard,
  measureOf,
} from './stats';

const b2526 = parseBattingSheet(batting2526, []);
const b2627 = parseBattingSheet(batting2627, []);
const w2526 = parseBowlingSheet(bowling2526, []);
const w2627 = parseBowlingSheet(bowling2627, []);

function batter(player: string, over: Partial<BattingRecord> = {}, from = b2627): BattingRecord {
  const found = from.find((r) => r.player === player);
  if (!found) throw new Error(`missing ${player}`);
  return { ...found, ...over };
}

describe('batting overview (real data)', () => {
  it('2026-27: totals, calculated average and strike rate, highest score', () => {
    // Runs 67+45+34+34 = 180. Dismissals (innings - not outs) 1+3+3+2 = 9 -> 180/9 = 20.00.
    // Balls 43+32+32+33 = 140 -> 180 x 100 / 140 = 128.57. Highest score 35 (Zain).
    const o = battingOverview(b2627);
    expect(o.totalRuns).toBe(180);
    expect(o.average).toBeCloseTo(20, 10);
    expect(o.strikeRate).toBeCloseTo(128.5714, 3);
    expect(o.highestScore).toBe(35);
  });

  it('2025-26: totals, calculated average and strike rate, highest score', () => {
    // Runs 257. Dismissals 34 -> 7.56. Balls 344 -> 74.71. Highest score 22 (Murtuza).
    const o = battingOverview(b2526);
    expect(o.totalRuns).toBe(257);
    expect(o.average).toBeCloseTo(257 / 34, 10);
    expect(o.strikeRate).toBeCloseTo(74.7093, 3);
    expect(o.highestScore).toBe(22);
  });

  it('returns null, never zero, when there is nothing to total', () => {
    expect(battingOverview([])).toEqual({
      totalRuns: null,
      average: null,
      strikeRate: null,
      highestScore: null,
    });
  });

  it('excludes a row whose not-outs exceed its innings from the average', () => {
    const bad = batter('Zain', { notOuts: { kind: 'value', value: 9, text: '9' } });
    // Only the valid rows count: 180 - 67 = 113 runs, dismissals 9 - 1 = 8 (Zain's dismissal removed).
    const o = battingOverview([bad, batter('Zaiduddin'), batter('Sameer'), batter('Anas')]);
    expect(o.average).toBeCloseTo(113 / 8, 10);
    // Runs total still counts Zain's valid runs.
    expect(o.totalRuns).toBe(180);
  });

  it('ignores blank runs in totals instead of counting them as zero', () => {
    const blank = batter('Zain', { runs: { kind: 'blank' } });
    expect(battingOverview([blank]).totalRuns).toBeNull();
    expect(battingOverview([blank, batter('Sameer')]).totalRuns).toBe(34);
  });
});

describe('batting boundaries (fours and sixes only)', () => {
  it('uses fours + sixes when both are recorded', () => {
    expect(foursAndSixes(batter('Zain'))).toEqual({ value: 6, text: '6' });
    expect(foursAndSixes(batter('Sameer'))).toEqual({ value: 4, text: '4' });
  });

  it('treats a blank fours or sixes cell as unavailable, never zero', () => {
    // 2025-26 Zain: fours 1, sixes blank.
    expect(foursAndSixes(batter('Zain', {}, b2526))).toBeNull();
    // 2025-26 Zaid: fours blank, sixes 1.
    expect(foursAndSixes(batter('Zaid', {}, b2526))).toBeNull();
  });

  it('2025-26: only three players have both boundary columns recorded', () => {
    const board = leaderboard(b2526, foursAndSixes, 'high');
    expect(board.map((e) => [e.player, e.text])).toEqual([
      ['Aakif', '6'],
      ['Murtuza', '3'],
      ['Sameer', '3'],
    ]);
  });

  it('does not use the 10s column', () => {
    // Murtuza has 10s = 1 and fours+sixes = 3; the total must still be 3.
    expect(foursAndSixes(batter('Murtuza', {}, b2526))).toEqual({ value: 3, text: '3' });
  });
});

describe('bowling overview (real data)', () => {
  it('2026-27: wickets, calculated average, economy and strike rate', () => {
    // Wickets 9+3+4+2 = 18. Runs 23+32+56+46 = 157 -> average 8.72.
    // Balls 38+40+40+20 = 138 -> economy 157 x 6 / 138 = 6.83; strike rate 138 / 18 = 7.67.
    const o = bowlingOverview(w2627);
    expect(o.totalWickets).toBe(18);
    expect(o.average).toBeCloseTo(157 / 18, 10);
    expect(o.economy).toBeCloseTo((157 * 6) / 138, 10);
    expect(o.strikeRate).toBeCloseTo(138 / 18, 10);
  });

  it('2025-26: a zero-wicket bowler adds runs but not a fabricated average', () => {
    // Wickets 30 (Zayed contributes 0). Runs over rows with runs and wickets: 409 -> 13.63.
    const o = bowlingOverview(w2526);
    expect(o.totalWickets).toBe(30);
    expect(o.average).toBeCloseTo(409 / 30, 10);
    // Balls 344 across rows with runs and balls -> economy 409 x 6 / 344 = 7.13.
    expect(o.economy).toBeCloseTo((409 * 6) / 344, 10);
    // Balls 344 / wickets 30 = 11.47 balls per wicket.
    expect(o.strikeRate).toBeCloseTo(344 / 30, 10);
  });

  it('returns null when no bowler has wickets', () => {
    const none = w2526.filter((r) => r.player === 'Zayed');
    const o = bowlingOverview(none);
    expect(o.average).toBeNull();
    expect(o.strikeRate).toBeNull();
    expect(o.economy).not.toBeNull();
  });
});

describe('leaderboards (real data, spreadsheet values)', () => {
  const batSR = (r: BattingRecord) => measureOf(r.strikeRate);
  const batAvg = (r: BattingRecord) => measureOf(r.average);

  it('2026-27 most runs: highest first, ties ordered by name', () => {
    const board = leaderboard(b2627, (r) => measureOf(r.runs), 'high');
    expect(board.map((e) => [e.player, e.text])).toEqual([
      ['Zain', '67'],
      ['Zaiduddin', '45'],
      ['Anas', '34'],
      ['Sameer', '34'],
    ]);
  });

  it('2026-27 best average uses the spreadsheet value (Zain 67.00 first)', () => {
    const board = leaderboard(b2627, batAvg, 'high');
    expect(board.map((e) => [e.player, e.text])).toEqual([
      ['Zain', '67.00'],
      ['Anas', '17.00'],
      ['Zaiduddin', '15.00'],
      ['Sameer', '11.33'],
    ]);
  });

  it('2026-27 best strike rate uses the spreadsheet value', () => {
    const board = leaderboard(b2627, batSR, 'high');
    expect(board[0]).toEqual({ player: 'Zain', text: '155.81', value: 155.81 });
    expect(board.map((e) => e.player)).toEqual(['Zain', 'Zaiduddin', 'Sameer', 'Anas']);
  });

  it('2025-26 best average excludes "-" (never out) and sorts lowest first', () => {
    // Anas has "-" as average; Zayed has a number. Lowest first.
    const board = leaderboard(b2526, batAvg, 'low');
    expect(board.some((e) => e.player === 'Anas')).toBe(false);
    expect(board[0]).toEqual({ player: 'Eshan', text: '0.50', value: 0.5 });
  });

  it('bowling best economy sorts lowest first and skips missing values', () => {
    const board = leaderboard(w2526, (r) => measureOf(r.economy), 'low');
    expect(board.map((e) => [e.player, e.text])).toEqual([
      ['Jonah', '4.00'],
      ['Sameer', '5.80'],
      ['Abdul Rahman', '6.12'],
      ['Zain', '6.53'],
      ['Zayed', '7.85'],
    ]);
  });

  it('bowling best average excludes Zayed (zero wickets, "-" average)', () => {
    const board = leaderboard(w2526, (r) => measureOf(r.average), 'low');
    expect(board.map((e) => e.player)).not.toContain('Zayed');
    expect(board[0]).toEqual({ player: 'Jonah', text: '4.00', value: 4 });
  });

  it('2026-27 most wickets', () => {
    const board = leaderboard(w2627, (r) => measureOf(r.wickets), 'high');
    expect(board.map((e) => [e.player, e.text])).toEqual([
      ['Zain', '9'],
      ['Sameer', '4'],
      ['Zaiduddin', '3'],
      ['Anas', '2'],
    ]);
  });

  it('a 0 is a real value and can rank (Zayed has 0 wickets)', () => {
    const board = leaderboard(w2526, (r) => measureOf(r.wickets), 'low');
    expect(board[0]).toEqual({ player: 'Zayed', text: '0', value: 0 });
  });

  it('applies an optional qualification rule when one is given', () => {
    const board = leaderboard(w2627, (r) => measureOf(r.wickets), 'high', {
      qualifies: (r) => r.player !== 'Zain',
    });
    expect(board[0].player).toBe('Sameer');
  });

  it('respects the limit', () => {
    expect(leaderboard(b2526, (r) => measureOf(r.runs), 'high', { limit: 2 })).toHaveLength(2);
  });
});
