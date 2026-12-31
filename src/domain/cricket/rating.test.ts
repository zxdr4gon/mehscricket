import { describe, expect, it } from 'vitest';
import battingCsv2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import bowlingCsv2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import battingCsv2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowlingCsv2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import { parseBattingSheet, parseBowlingSheet } from '../../data/parsing/parseSeason';
import { buildPlayers } from './players';
import { overall, rateAttributes, type BattingFigures, type BowlingFigures, curve, SCALE } from './rating';
import { rateSheetRows, parseTypedBalls, parseTypedNumber } from './ratingInputs';

const noBat: BattingFigures = {
  innings: null,
  notOuts: null,
  runs: null,
  balls: null,
  strikeRate: null,
  average: null,
  sixes: null,
};
const noBowl: BowlingFigures = { wickets: null, balls: null, runs: null, economy: null };

function bat(overrides: Partial<BattingFigures>): BattingFigures {
  return { ...noBat, ...overrides };
}
function bowl(overrides: Partial<BowlingFigures>): BowlingFigures {
  return { ...noBowl, ...overrides };
}

/**
 * Spec §7, checked against the real published sheets (not against parser output). Each row is
 * [season, name, BAT, POW, TEMPO, BOWL, All-Rounder, Batter, Bowler].
 */
const EXPECTED: [string, string, number, number, number, number, number, number, number][] = [
  ['2025-26', 'Aakif', 42, 51, 50, 32, 41, 45, 37],
  ['2025-26', 'Abdul Rahman', 36, 46, 42, 44, 42, 41, 43],
  ['2025-26', 'Anas', 41, 40, 35, 40, 39, 39, 40],
  ['2025-26', 'Eshan', 36, 40, 29, 40, 37, 36, 39],
  ['2025-26', 'Jonah', 39, 40, 40, 45, 41, 40, 43],
  ['2025-26', 'Kris', 40, 40, 38, 40, 40, 40, 40],
  ['2025-26', 'Moosa', 40, 40, 39, 40, 40, 40, 40],
  ['2025-26', 'Murtuza', 39, 40, 41, 40, 40, 40, 40],
  ['2025-26', 'Rishi', 50, 40, 40, 40, 43, 44, 41],
  ['2025-26', 'Sameer', 40, 31, 35, 32, 35, 36, 33],
  ['2025-26', 'Zaid', 52, 33, 47, 33, 42, 44, 36],
  ['2025-26', 'Zain', 36, 40, 31, 44, 38, 37, 42],
  ['2025-26', 'Zayed', 40, 40, 35, 29, 35, 38, 32],
  ['2026-27', 'Anas', 47, 38, 49, 32, 41, 44, 36],
  ['2026-27', 'Sameer', 44, 39, 50, 37, 42, 44, 39],
  ['2026-27', 'Zaiduddin', 47, 48, 62, 39, 47, 50, 43],
  ['2026-27', 'Zain', 62, 44, 71, 62, 61, 60, 61],
];

describe('real sheets against the approved rating table (spec §7)', () => {
  const seasons: Record<string, { batting: string; bowling: string }> = {
    '2025-26': { batting: battingCsv2526, bowling: bowlingCsv2526 },
    '2026-27': { batting: battingCsv2627, bowling: bowlingCsv2627 },
  };
  const profilesBySeason = Object.fromEntries(
    Object.entries(seasons).map(([season, csv]) => [
      season,
      buildPlayers(parseBattingSheet(csv.batting, []), parseBowlingSheet(csv.bowling, [])),
    ]),
  );

  it.each(EXPECTED)('%s %s matches the approved values', (season, name, b, p, t, w, ar, ba, bo) => {
    const profile = profilesBySeason[season].find((x) => x.name === name);
    expect(profile, `${season} ${name} exists`).toBeDefined();
    const result = rateSheetRows(profile!.batting, profile!.bowling);
    expect(result.attributes).toEqual({ BAT: b, POW: p, TEMPO: t, BOWL: w });
    expect(overall(result.attributes, 'All-Rounder')).toBe(ar);
    expect(overall(result.attributes, 'Batter')).toBe(ba);
    expect(overall(result.attributes, 'Bowler')).toBe(bo);
  });

  it('covers all 17 records', () => {
    expect(EXPECTED).toHaveLength(17);
  });

  it('flags no real record internally', () => {
    for (const [season, profiles] of Object.entries(profilesBySeason)) {
      for (const p of profiles) {
        expect(rateSheetRows(p.batting, p.bowling).flags, `${season} ${p.name}`).toEqual([]);
      }
    }
  });
});

describe('curve anchors', () => {
  it('gives exactly 40 at the median and 90 at +2 sigma', () => {
    expect(curve(SCALE.BAT.median, 'BAT')).toBeCloseTo(40, 10);
    expect(curve(SCALE.BAT.median + 2 * SCALE.BAT.sigma, 'BAT')).toBeCloseTo(90, 6);
  });

  it('treats ECON as lower-is-better', () => {
    expect(curve(SCALE.ECON.median - 2 * SCALE.ECON.sigma, 'ECON')).toBeCloseTo(90, 6);
    expect(curve(SCALE.ECON.median + SCALE.ECON.sigma, 'ECON')).toBeLessThan(40);
  });
});

describe('batting', () => {
  it('uses the sheet average when dismissals exist', () => {
    const r = rateAttributes(bat({ innings: 3, notOuts: 1, average: 30, runs: 60, balls: 40, strikeRate: 150, sixes: 1 }), null);
    expect(r.flags).toEqual([]);
  });

  it('gives 40 when dismissals exist but the average is blank (no reconstruction from Runs)', () => {
    const r = rateAttributes(bat({ innings: 2, notOuts: 0, average: null, runs: 30, balls: 30, strikeRate: 100, sixes: 0 }), null);
    expect(r.attributes.BAT).toBe(40);
    expect(r.flags).toContain('invalid:BAT');
  });

  it('uses Runs when every innings was not out, so a 50 not out rates above a 40 baseline', () => {
    const notOut = rateAttributes(bat({ innings: 1, notOuts: 1, runs: 50, average: null, balls: 30, strikeRate: 166.67, sixes: 0 }), null);
    const nothing = rateAttributes(bat({ innings: 1, notOuts: 1, runs: 0, average: null, balls: 0, strikeRate: null, sixes: null }), null);
    expect(notOut.attributes.BAT).toBeGreaterThan(40);
    expect(nothing.attributes.BAT).toBe(40);
  });

  it('flags NO outside 0..Innings and sets BAT to the baseline', () => {
    const r = rateAttributes(bat({ innings: 2, notOuts: 3, average: 10, runs: 10, balls: 10, strikeRate: 100, sixes: 0 }), null);
    expect(r.attributes.BAT).toBe(40);
    expect(r.flags).toContain('invalid:BAT');
  });
});

describe('strike rate, sixes and invalid combinations', () => {
  it('sets TEMPO to 40 when S/R disagrees with Runs and Balls by more than 0.6', () => {
    const r = rateAttributes(bat({ innings: 1, notOuts: 0, average: 10, runs: 10, balls: 10, strikeRate: 150, sixes: 0 }), null);
    expect(r.flags).toContain('invalid:TEMPO');
  });

  it('sets POW to 40 when sixes × 6 exceeds runs', () => {
    const r = rateAttributes(bat({ innings: 1, notOuts: 0, average: 6, runs: 6, balls: 10, strikeRate: 60, sixes: 3 }), null);
    expect(r.flags).toContain('invalid:POW');
  });

  it('treats a blank Sixes value as missing (40, no evidence) and a zero as evidence', () => {
    const blank = rateAttributes(bat({ innings: 1, notOuts: 0, average: 20, runs: 20, balls: 20, strikeRate: 100, sixes: null }), null);
    const zero = rateAttributes(bat({ innings: 1, notOuts: 0, average: 20, runs: 20, balls: 20, strikeRate: 100, sixes: 0 }), null);
    expect(blank.attributes.POW).toBe(40);
    expect(zero.attributes.POW).toBeLessThan(40);
  });
});

describe('bowling components', () => {
  it('uses the available component when wickets are blank (BOWL = sqrt(40 × ECON))', () => {
    // ECON for 10 overs at 8.00 runs per over, shrunk toward the median, is about 33.16.
    // sqrt(40 × 33.16) = 36.42, which rounds to 36. Blank wickets are missing, so no internal flag.
    const r = rateAttributes(null, bowl({ wickets: null, balls: 60, runs: 80, economy: 8 }));
    expect(r.attributes.BOWL).toBe(36);
    expect(r.flags).toEqual([]);
  });

  it('uses the available component when economy is blank (BOWL = sqrt(WRATE × 40))', () => {
    const r = rateAttributes(null, bowl({ wickets: 6, balls: 60, runs: null, economy: null }));
    expect(r.attributes.BOWL).toBe(40);
  });

  it('gives BOWL 40 when both components are missing', () => {
    expect(rateAttributes(null, bowl({ balls: 60 })).attributes.BOWL).toBe(40);
  });

  it('counts a genuine zero-wicket spell as evidence', () => {
    // 26 balls, 0 wickets, 34 runs (economy 7.85): spec §7 gives BOWL 28.6, rounded to 29.
    const r = rateAttributes(null, bowl({ wickets: 0, balls: 26, runs: 34, economy: 7.85 }));
    expect(r.attributes.BOWL).toBe(29);
  });

  it('sets WRATE to 40 when wickets are present but balls are zero', () => {
    const r = rateAttributes(null, bowl({ wickets: 2, balls: 0, runs: 0, economy: null }));
    expect(r.attributes.BOWL).toBe(40);
    expect(r.flags).toContain('invalid:BOWL');
  });

  it('sets ECON to missing when economy disagrees with runs by more than 0.02', () => {
    const r = rateAttributes(null, bowl({ wickets: 2, balls: 60, runs: 65, economy: 8 }));
    expect(r.flags).toContain('invalid:BOWL');
  });
});

describe('overall rating', () => {
  it('changes only with card type, never the attributes', () => {
    const attrs = { BAT: 62, POW: 44, TEMPO: 71, BOWL: 62 };
    expect(overall(attrs, 'All-Rounder')).toBe(61);
    expect(overall(attrs, 'Batter')).toBe(60);
    expect(overall(attrs, 'Bowler')).toBe(61);
  });

  it('is 40 for a player with no figures in either discipline', () => {
    const r = rateAttributes(null, null);
    expect(r.attributes).toEqual({ BAT: 40, POW: 40, TEMPO: 40, BOWL: 40 });
    expect(overall(r.attributes, 'All-Rounder')).toBe(40);
  });
});

describe('typed input (manual entry)', () => {
  it('reads blank as missing and malformed text as missing', () => {
    expect(parseTypedNumber('')).toBeNull();
    expect(parseTypedNumber('abc')).toBeNull();
    expect(parseTypedNumber(' 12 ')).toBe(12);
    expect(parseTypedNumber('0')).toBe(0);
  });

  it('converts cricket overs notation to balls', () => {
    expect(parseTypedBalls('3')).toBe(18);
    expect(parseTypedBalls('3.2')).toBe(20);
    expect(parseTypedBalls('3.6')).toBeNull();
    expect(parseTypedBalls('')).toBeNull();
  });
});
