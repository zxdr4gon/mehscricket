import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import { parseBattingSheet, parseBowlingSheet } from '../../data/parsing/parseSeason';
import type { BattingRecord } from '../../data/types';
import { battingOverview, bowlingOverview, bowlingTeamFigures, foursAndSixes, leaderboard, measureOf } from './stats';

const b2526 = parseBattingSheet(batting2526, []);
const b2627 = parseBattingSheet(batting2627, []);
const w2526 = parseBowlingSheet(bowling2526, []);
const w2627 = parseBowlingSheet(bowling2627, []);

function batter(player: string, over: Partial<BattingRecord> = {}, from = b2627): BattingRecord {
  const found = from.find((r) => r.player === player);
  if (!found) throw new Error(`missing ${player}`);
  return { ...found, ...over };
}

describe('batting totals (real data)', () => {
  it('2026-27: total runs and highest score', () => {
    // Runs 67+45+34+34 = 180. Highest score 35 (Zain).
    expect(battingOverview(b2627)).toEqual({ totalRuns: 180, highestScore: 35 });
  });

  it('2025-26: total runs and highest score', () => {
    // Runs 257. Highest score 22 (Murtuza).
    expect(battingOverview(b2526)).toEqual({ totalRuns: 257, highestScore: 22 });
  });

  it('returns null, never zero, when there is nothing to total', () => {
    expect(battingOverview([])).toEqual({ totalRuns: null, highestScore: null });
  });

  it('ignores blank runs in totals instead of counting them as zero', () => {
    const blank = batter('Zain', { runs: { kind: 'blank' } });
    expect(battingOverview([blank]).totalRuns).toBeNull();
    expect(battingOverview([blank, batter('Sameer')]).totalRuns).toBe(34);
  });

  it('does not return team average or strike rate (not calculated, by owner decision)', () => {
    expect(Object.keys(battingOverview(b2627)).sort()).toEqual(['highestScore', 'totalRuns']);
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

describe('bowling totals (real data)', () => {
  it('2026-27: total wickets', () => {
    expect(bowlingOverview(w2627).totalWickets).toBe(18);
  });

  it('2025-26: total wickets, with blank wicket cells left out', () => {
    // 6+6+2+3+5+8+0 = 30 (Anas, Kris and Rishi are blank).
    expect(bowlingOverview(w2526).totalWickets).toBe(30);
  });

  it('returns null, never zero, when no wickets are recorded', () => {
    expect(bowlingOverview([]).totalWickets).toBeNull();
  });

  it('2026-27: team figures calculated from raw totals (runs 157, wickets 18, balls 138)', () => {
    const team = bowlingOverview(w2627).team;
    expect(team?.totals).toEqual({ runs: 157, wickets: 18, balls: 138 });
    expect(team?.average).toBeCloseTo(157 / 18, 6); // 8.72
    expect(team?.economy).toBeCloseTo(157 / 23, 6); // 138 balls = 23.0 overs; 6.83
    expect(team?.strikeRate).toBeCloseTo(138 / 18, 6); // 7.67
  });

  it('2026-27: the raw balls total equals the overs column converted to balls (23.0 overs)', () => {
    expect(bowlingOverview(w2627).team?.totals.balls).toBe(23 * 6);
  });

  it('2025-26: team figures are not calculated; Anas, Kris and Rishi are listed as incomplete', () => {
    const overview = bowlingOverview(w2526);
    expect(overview.team).toBeNull();
    expect(overview.incompletePlayers).toEqual(['Anas', 'Kris', 'Rishi']);
  });

  it('no rows: team figures are not calculated and nothing is listed', () => {
    expect(bowlingOverview([])).toEqual({ totalWickets: null, team: null, incompletePlayers: [] });
  });

  it('zero wickets: average and strike rate are unavailable, economy is still valid', () => {
    const figures = bowlingTeamFigures({ runs: 10, wickets: 0, balls: 12 });
    expect(figures.average).toBeNull();
    expect(figures.strikeRate).toBeNull();
    expect(figures.economy).toBeCloseTo(5, 6);
  });

  it('a blank runs cell alone makes the team figures unavailable', () => {
    const blankRuns = { ...w2627[0], runsConceded: { kind: 'blank' as const } };
    const overview = bowlingOverview([blankRuns, ...w2627.slice(1)]);
    expect(overview.team).toBeNull();
    expect(overview.incompletePlayers).toEqual([w2627[0].player]);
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
