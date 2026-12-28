import { describe, expect, it } from 'vitest';
import type { MatchRecord } from '../../data/types';
import { mapMatchResult } from './result';
import { parseScore } from './score';
import { parseOvers } from './overs';
import { sortMatchesNewestFirst } from './matches';

// SYNTHETIC records: test ordering only.
function match(row: number, date: string | null): MatchRecord {
  return {
    row,
    date,
    opponent: 'Opp',
    result: mapMatchResult('WON'),
    score: parseScore('10/1'),
    overs: parseOvers('1'),
    opponentScore: parseScore('9/1'),
    opponentOvers: parseOvers('1'),
  };
}

describe('sortMatchesNewestFirst', () => {
  it('orders by date, newest first, without changing any date', () => {
    const sorted = sortMatchesNewestFirst([match(4, '2026-03-23'), match(5, '2026-11-07'), match(6, '2026-04-20')]);
    expect(sorted.map((m) => m.date)).toEqual(['2026-11-07', '2026-04-20', '2026-03-23']);
  });

  it('keeps sheet order for matches on the same date', () => {
    const sorted = sortMatchesNewestFirst([match(7, '2026-04-20'), match(8, '2026-04-20')]);
    expect(sorted.map((m) => m.row)).toEqual([7, 8]);
  });

  it('puts matches with no date last and does not drop them', () => {
    const sorted = sortMatchesNewestFirst([match(4, null), match(5, '2026-01-01')]);
    expect(sorted.map((m) => m.date)).toEqual(['2026-01-01', null]);
  });

  it('does not enforce any season date range', () => {
    const sorted = sortMatchesNewestFirst([match(4, '2030-01-01'), match(5, '1999-12-31')]);
    expect(sorted).toHaveLength(2);
  });
});
