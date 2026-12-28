import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import matches2526 from '../../data/fixtures/real/matches-2025-26.csv?raw';
import matches2627 from '../../data/fixtures/real/matches-2026-27.csv?raw';
import { parseBattingSheet, parseBowlingSheet, parseMatchesSheet } from '../../data/parsing/parseSeason';
import type { MatchRecord } from '../../data/types';
import { recentMatches, seasonRecords, teamRecord } from './home';

const m2627 = parseMatchesSheet(matches2627, []);
const m2526 = parseMatchesSheet(matches2526, []);
const b2627 = parseBattingSheet(batting2627, []);
const b2526 = parseBattingSheet(batting2526, []);
const w2627 = parseBowlingSheet(bowling2627, []);
const w2526 = parseBowlingSheet(bowling2526, []);

describe('team record (Result column only)', () => {
  it('2026-27: two recorded wins', () => {
    expect(teamRecord(m2627)).toEqual({
      recorded: 2,
      won: 2,
      lost: 0,
      tied: 0,
      noResult: 0,
      unrecorded: 0,
    });
  });

  it('2025-26: five recorded losses', () => {
    expect(teamRecord(m2526)).toEqual({
      recorded: 5,
      won: 0,
      lost: 5,
      tied: 0,
      noResult: 0,
      unrecorded: 0,
    });
  });

  it('a blank or unrecognised result is counted as unrecorded, never as a loss', () => {
    const blank = { ...m2627[0], result: { kind: 'blank' } as MatchRecord['result'] };
    const record = teamRecord([blank, m2627[1]]);
    expect(record.recorded).toBe(1);
    expect(record.won).toBe(1);
    expect(record.lost).toBe(0);
    expect(record.unrecorded).toBe(1);
  });

  it('no matches gives zeros, not a made-up record', () => {
    expect(teamRecord([])).toEqual({ recorded: 0, won: 0, lost: 0, tied: 0, noResult: 0, unrecorded: 0 });
  });
});

describe('recent matches', () => {
  it('newest first, limited to the requested count', () => {
    const recent = recentMatches(m2627, 5);
    expect(recent.map((m) => m.date)).toEqual(['2026-11-07', '2026-03-23']);
  });

  it('limit is respected', () => {
    expect(recentMatches(m2526, 3)).toHaveLength(3);
  });
});

describe('season records (2026-27)', () => {
  it('highest score, most wickets and best economy come from the supplied values', () => {
    const records = seasonRecords(b2627, w2627);
    const byLabel = Object.fromEntries(records.map((r) => [r.label, r]));
    expect(byLabel['Highest score']).toMatchObject({ value: '35', players: ['Zain'] });
    expect(byLabel['Most wickets']).toMatchObject({ value: '9', players: ['Zain'] });
    expect(byLabel['Best economy']).toMatchObject({ value: '3.63', players: ['Zain'] });
  });
});

describe('season records (2025-26)', () => {
  it('most boundaries: only players with both fours and sixes are ranked (Aakif, 6)', () => {
    const boundaries = seasonRecords(b2526, w2526).find((r) => r.label === 'Most boundaries');
    expect(boundaries).toMatchObject({ value: '6', players: ['Aakif'] });
  });

  it('highest score: Murtuza, 22', () => {
    const highest = seasonRecords(b2526, w2526).find((r) => r.label === 'Highest score');
    expect(highest).toMatchObject({ value: '22', players: ['Murtuza'] });
  });

  it('no batting or bowling rows gives no records (no placeholders)', () => {
    expect(seasonRecords([], [])).toEqual([]);
  });
});
