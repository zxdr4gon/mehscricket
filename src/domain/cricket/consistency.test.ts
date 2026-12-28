import { describe, expect, it } from 'vitest';
import type { BattingRecord, BowlingRecord } from '../../data/types';
import { battingConsistency, bowlingConsistency } from './consistency';
import { parseNumber, type ParsedValue } from './values';

// SYNTHETIC records: these test the arithmetic checks only.
const n = (raw: string, kind: 'integer' | 'decimal' = 'integer'): ParsedValue<number> => parseNumber(raw, kind);

type BattingNumeric = Exclude<keyof BattingRecord, 'row' | 'player' | 'photoUrl'>;
type BowlingNumeric = Exclude<keyof BowlingRecord, 'row' | 'player'>;

function batting(over: Partial<Record<BattingNumeric, ParsedValue<number>>>): BattingRecord {
  return {
    row: 5,
    player: 'Synthetic',
    matches: n('1'),
    innings: n('1'),
    runs: n('30'),
    balls: n('40'),
    strikeRate: n('75.00', 'decimal'),
    average: n('30.00', 'decimal'),
    notOuts: n('0'),
    fours: n(''),
    sixes: n(''),
    tens: n(''),
    highScore: n('20'),
    catches: n('0'),
    photoUrl: null,
    ...over,
  };
}

function bowling(over: Partial<Record<BowlingNumeric, ParsedValue<number>>>): BowlingRecord {
  return {
    row: 4,
    player: 'Synthetic',
    matches: n('1'),
    innings: n('1'),
    wickets: n('2'),
    balls: n('24'),
    overs: n('24'),
    runsConceded: n('16'),
    economy: n('4.00', 'decimal'),
    average: n('8.00', 'decimal'),
    strikeRate: n('12.00', 'decimal'),
    ...over,
  };
}

describe('batting consistency checks', () => {
  it('passes when the sheet values agree with the arithmetic', () => {
    expect(battingConsistency(batting({}))).toEqual([]);
  });

  it('reports a strike rate that disagrees with runs and balls, without changing it', () => {
    const notes = battingConsistency(batting({ strikeRate: n('90.00', 'decimal') }));
    expect(notes).toHaveLength(1);
    expect(notes[0].check).toBe('S/R');
  });

  it('reports an average shown for a player never dismissed', () => {
    const notes = battingConsistency(batting({ notOuts: n('2'), innings: n('2'), average: n('30.00', 'decimal') }));
    expect(notes.map((note) => note.check)).toContain('Ave');
  });

  it('accepts a dash average for a player never dismissed', () => {
    const notes = battingConsistency(batting({ notOuts: n('2'), innings: n('2'), average: n('-') }));
    expect(notes).toEqual([]);
  });
});

describe('bowling consistency checks', () => {
  it('passes when economy, average and strike rate agree', () => {
    expect(bowlingConsistency(bowling({}))).toEqual([]);
  });

  it('reports an economy that disagrees with runs over overs', () => {
    const notes = bowlingConsistency(bowling({ economy: n('6.00', 'decimal') }));
    expect(notes.map((note) => note.check)).toContain('Economy');
  });

  it('reports an average shown with zero wickets', () => {
    const notes = bowlingConsistency(bowling({ wickets: n('0'), average: n('8.00', 'decimal') }));
    expect(notes.map((note) => note.check)).toContain('Ave/S/R');
  });
});
