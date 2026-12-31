import { describe, expect, it } from 'vitest';
import battingCsv from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowlingCsv from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import { parseBattingSheet, parseBowlingSheet } from '../../data/parsing/parseSeason';
import { buildPlayers } from './players';
import { cardFromManual, cardFromProfile, emptyManualEntry, type ManualEntry } from './playerCard';

const profiles = buildPlayers(parseBattingSheet(battingCsv, []), parseBowlingSheet(bowlingCsv, []));
const zain = profiles.find((p) => p.key === 'zain')!;

function entry(overrides: { name?: string; batting?: Partial<ManualEntry['batting']>; bowling?: Partial<ManualEntry['bowling']> }): ManualEntry {
  const base = emptyManualEntry();
  return {
    ...base,
    name: overrides.name ?? '',
    batting: { ...base.batting, ...overrides.batting },
    bowling: { ...base.bowling, ...overrides.bowling },
  };
}

describe('automatic card from the sheets', () => {
  it('shows the four attributes and OVR for the chosen card type', () => {
    const card = cardFromProfile(zain, '2026-27', null, 'All-Rounder');
    expect(card.attributes).toEqual({ BAT: 62, POW: 44, TEMPO: 71, BOWL: 62 });
    expect(card.ovr).toBe(61);
    expect(card.roleLabel).toBe('Batting & Bowling');
    expect(card.flags).toEqual([]);
  });

  it('changes OVR only when the card type changes', () => {
    const batter = cardFromProfile(zain, '2026-27', null, 'Batter');
    const bowler = cardFromProfile(zain, '2026-27', null, 'Bowler');
    expect(batter.attributes).toEqual(cardFromProfile(zain, '2026-27', null, 'All-Rounder').attributes);
    expect(bowler.attributes).toEqual(batter.attributes);
    expect(batter.ovr).toBe(60);
    expect(bowler.ovr).toBe(61);
  });

  it('carries the photo URL and season label through', () => {
    const card = cardFromProfile(zain, '2026-27', 'https://example.test/p.jpg', 'Batter');
    expect(card.photoUrl).toBe('https://example.test/p.jpg');
    expect(card.seasonLabel).toBe('2026-27');
  });
});

describe('manual card', () => {
  it('uses the baseline of 40 for every attribute when nothing is typed', () => {
    const card = cardFromManual(emptyManualEntry(), '2026-27', 'All-Rounder');
    expect(card.attributes).toEqual({ BAT: 40, POW: 40, TEMPO: 40, BOWL: 40 });
    expect(card.ovr).toBe(40);
    expect(card.roleLabel).toBeNull();
  });

  it('labels the role from the figures typed', () => {
    const batting = cardFromManual(entry({ batting: { runs: '30' } }), '2026-27', 'Batter');
    const bowling = cardFromManual(entry({ bowling: { wickets: '2' } }), '2026-27', 'Bowler');
    const both = cardFromManual(entry({ batting: { runs: '30' }, bowling: { wickets: '2' } }), '2026-27', 'All-Rounder');
    expect(batting.roleLabel).toBe('Batting');
    expect(bowling.roleLabel).toBe('Bowling');
    expect(both.roleLabel).toBe('Batting & Bowling');
  });

  it('converts overs to balls for the bowling figures', () => {
    const typed = cardFromManual(entry({ bowling: { overs: '10', wickets: '2', runsConceded: '80', economy: '8' } }), '2026-27', 'Bowler');
    // 2 wickets in 60 balls: WRATE ≈ 18.9, ECON ≈ 33.2, BOWL = √(18.9 × 33.2) ≈ 25.
    expect(typed.attributes.BOWL).toBe(25);
  });

  it('records malformed typed text as an internal flag and treats it as missing', () => {
    const card = cardFromManual(entry({ batting: { runs: 'lots', innings: '1', notOuts: '0', average: '20' } }), '2026-27', 'Batter');
    expect(card.flags).toContain('typed:runs');
    expect(card.attributes.BAT).toBeGreaterThan(40);
  });

  it('trims the name and keeps it as typed otherwise', () => {
    expect(cardFromManual(entry({ name: '  Sam Lee ' }), '2026-27', 'All-Rounder').name).toBe('Sam Lee');
  });
});
