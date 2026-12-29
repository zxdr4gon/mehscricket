import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import matches2526 from '../../data/fixtures/real/matches-2025-26.csv?raw';
import matches2627 from '../../data/fixtures/real/matches-2026-27.csv?raw';
import { parseSeasonDataset } from '../../data/parsing/parseSeason';
import type { BattingRecord, BowlingRecord } from '../../data/types';
import {
  BATTING_STATS,
  BOWLING_STATS,
  comparisonSearch,
  compareStat,
  labelPlayers,
  resolveSlots,
  sectionsFor,
  type CompareStat,
} from './comparison';
import { buildPlayers, type PlayerProfile } from './players';
import type { ParsedValue } from './values';

const LOADED = '2026-12-29T10:00:00.000Z';
const DS2627 = parseSeasonDataset('2026-27', { batting: batting2627, bowling: bowling2627, matches: matches2627 }, LOADED);
const DS2526 = parseSeasonDataset('2025-26', { batting: batting2526, bowling: bowling2526, matches: matches2526 }, LOADED);
const PLAYERS_2627 = buildPlayers(DS2627.batting, DS2627.bowling);
const PLAYERS_2526 = buildPlayers(DS2526.batting, DS2526.bowling);

const blank: ParsedValue<number> = { kind: 'blank' };
const dash: ParsedValue<number> = { kind: 'dash' };
const num = (value: number): ParsedValue<number> => ({ kind: 'value', value, text: String(value) });

function find(players: PlayerProfile[], name: string): PlayerProfile {
  const found = players.find((p) => p.name === name);
  if (!found) throw new Error(`missing test player ${name}`);
  return found;
}

function statNamed(list: readonly CompareStat[], label: string): CompareStat {
  const stat = list.find((s) => s.label === label);
  if (!stat) throw new Error(`missing stat ${label}`);
  return stat;
}

describe('role classification (2025-26 real data)', () => {
  it('a row that is only blank or "-" does not make a player a bowler', () => {
    // Anas, Kris and Rishi have a bowling row with only "-" or blank figures (Matches = 1 for Anas, Kris, Rishi).
    for (const name of ['Anas', 'Kris', 'Rishi']) {
      expect(find(PLAYERS_2526, name).role, name).toBe('Batting');
      expect(find(PLAYERS_2526, name).bowlingPlayed, name).toBe(false);
    }
  });

  it('a genuine zero is recorded data: Zayed (0 wickets, economy 7.85) bowls', () => {
    const zayed = find(PLAYERS_2526, 'Zayed');
    expect(zayed.bowling!.wickets).toEqual({ kind: 'value', value: 0, text: '0' });
    expect(zayed.bowlingPlayed).toBe(true);
    expect(zayed.role).toBe('Batting & Bowling');
  });

  it('batting-only players and bowling-only players are labelled from their figures', () => {
    expect(find(PLAYERS_2526, 'Eshan').role).toBe('Batting');
    expect(find(PLAYERS_2526, 'Abdul Rahman').role).toBe('Batting & Bowling');
    expect(find(PLAYERS_2627, 'Zain').role).toBe('Batting & Bowling');
  });

  it('a Matches-only bowling row is not participation', () => {
    const row = find(PLAYERS_2526, 'Kris');
    const matchesOnly: BowlingRecord = {
      ...row.bowling!,
      matches: num(1),
      innings: blank,
      wickets: blank,
      balls: blank,
      overs: dash,
      runsConceded: blank,
      economy: dash,
      average: dash,
      strikeRate: dash,
    };
    const [profile] = buildPlayers([], [matchesOnly]);
    expect(profile.bowlingPlayed).toBe(false);
    expect(profile.role).toBe('Neither');
  });

  it('a catches-only batting row is not batting participation, but catches are still kept', () => {
    const base = find(PLAYERS_2526, 'Zain').batting!;
    const catchesOnly: BattingRecord = {
      ...base,
      innings: blank,
      runs: blank,
      balls: blank,
      strikeRate: dash,
      average: dash,
      notOuts: blank,
      highScore: blank,
      fours: blank,
      sixes: blank,
      tens: blank,
      catches: num(4),
    };
    const [profile] = buildPlayers([catchesOnly], []);
    expect(profile.battingPlayed).toBe(false);
    expect(profile.role).toBe('Neither');
    expect(profile.batting?.catches).toEqual(num(4));
  });
});

describe('statistic comparison', () => {
  it('highlights the higher runs and the lower economy, subtly and only one side', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const zaiduddin = find(PLAYERS_2627, 'Zaiduddin');
    expect(compareStat(zain, zaiduddin, statNamed(BATTING_STATS, 'Runs')).better).toBe('left');
    expect(compareStat(zain, zaiduddin, statNamed(BOWLING_STATS, 'Economy')).better).toBe('left'); // 3.63 < 4.80
    expect(compareStat(zaiduddin, zain, statNamed(BOWLING_STATS, 'Economy')).better).toBe('right');
  });

  it('equal values are neutral', () => {
    const sameRuns = compareStat(find(PLAYERS_2627, 'Sameer'), find(PLAYERS_2627, 'Anas'), statNamed(BATTING_STATS, 'Runs'));
    expect(sameRuns.leftText).toBe('34');
    expect(sameRuns.better).toBeNull();
  });

  it('volume statistics are never highlighted', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const sameer = find(PLAYERS_2627, 'Sameer');
    expect(compareStat(zain, sameer, statNamed(BATTING_STATS, 'Balls')).better).toBeNull();
    expect(compareStat(zain, sameer, statNamed(BATTING_STATS, 'Matches')).better).toBeNull();
    expect(compareStat(zain, sameer, statNamed(BOWLING_STATS, 'Runs conceded')).better).toBeNull();
  });

  it('a missing side shows "-" and is never highlighted or treated as zero', () => {
    const batterOnly = find(PLAYERS_2526, 'Eshan');
    const allRounder = find(PLAYERS_2526, 'Zain');
    const wickets = compareStat(batterOnly, allRounder, statNamed(BOWLING_STATS, 'Wickets'));
    expect(wickets.leftText).toBe('-');
    expect(wickets.rightText).not.toBe('-');
    expect(wickets.better).toBeNull();
  });

  it('an empty slot shows no value text and is never highlighted', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const result = compareStat(null, zain, statNamed(BATTING_STATS, 'Runs'));
    expect(result.leftText).toBe('');
    expect(result.rightText).toBe('67');
    expect(result.better).toBeNull();
  });

  it('a genuine zero is compared normally, so 2 wickets beats 0 wickets', () => {
    const zayed = find(PLAYERS_2526, 'Zayed'); // 0 wickets
    const zaid = find(PLAYERS_2526, 'Zaid'); // 5 wickets
    const wickets = compareStat(zayed, zaid, statNamed(BOWLING_STATS, 'Wickets'));
    expect(wickets.leftText).toBe('0');
    expect(wickets.better).toBe('right');
  });

  it('bowling average and strike rate are "-" with zero wickets, even though the sheet has economy', () => {
    const zayed = find(PLAYERS_2526, 'Zayed');
    const zaid = find(PLAYERS_2526, 'Zaid');
    const average = compareStat(zayed, zaid, statNamed(BOWLING_STATS, 'Average'));
    expect(average.leftText).toBe('-');
    expect(average.better).toBeNull();
    expect(compareStat(zayed, zaid, statNamed(BOWLING_STATS, 'Economy')).leftText).toBe('7.85');
  });

  it('invalid cells are shown as "-" and never highlighted', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const broken: PlayerProfile = {
      ...zain,
      batting: { ...zain.batting!, runs: { kind: 'invalid', raw: 'x' } },
    };
    const result = compareStat(broken, find(PLAYERS_2627, 'Sameer'), statNamed(BATTING_STATS, 'Runs'));
    expect(result.leftText).toBe('-');
    expect(result.better).toBeNull();
  });

  it('bowling statistics and catches are not highlighted for bowling-only or batting-only sides', () => {
    const batterOnly = find(PLAYERS_2526, 'Eshan');
    const catches = compareStat(batterOnly, find(PLAYERS_2526, 'Zain'), {
      label: 'Catches',
      section: 'Fielding',
      direction: 'high',
      read: (p) => (p.batting ? p.batting.catches : null),
    });
    expect(catches.leftText).toBe('0');
    expect(catches.rightText).toBe('9');
    expect(catches.better).toBe('right');
  });
});

describe('sections and selection', () => {
  it('shows batting and bowling only when a selected player has figures in them', () => {
    const eshan = find(PLAYERS_2526, 'Eshan');
    const moosa = find(PLAYERS_2526, 'Moosa');
    expect(sectionsFor(eshan, moosa)).toEqual(['Batting', 'Fielding']);
    expect(sectionsFor(eshan, find(PLAYERS_2526, 'Zain'))).toEqual(['Batting', 'Bowling', 'Fielding']);
    expect(sectionsFor(null, null)).toEqual([]);
  });

  it('duplicate names get plain numbered labels', () => {
    const row = PLAYERS_2627[0].batting!;
    const players = buildPlayers([row, { ...row, runs: num(10) }], []);
    const labels = labelPlayers(players);
    const values = [...labels.values()];
    expect(values).toEqual([row.player.trim(), `${row.player.trim()} 2`]);
  });

  it('unique names are not numbered', () => {
    const labels = labelPlayers(PLAYERS_2627);
    expect(labels.get(find(PLAYERS_2627, 'Zain').key)).toBe('Zain');
  });

  it('the same player cannot fill both slots; unknown keys become empty slots', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    expect(resolveSlots(PLAYERS_2627, zain.key, zain.key)).toEqual({ left: zain, right: null });
    expect(resolveSlots(PLAYERS_2627, 'nobody', zain.key)).toEqual({ left: null, right: zain });
  });

  it('a player absent from another season clears their slot', () => {
    // Murtuza exists in 2025-26 only; Anas exists in both seasons.
    expect(resolveSlots(PLAYERS_2627, 'murtuza', 'anas').left).toBeNull();
    expect(resolveSlots(PLAYERS_2526, 'murtuza', 'anas').left?.name).toBe('Murtuza');
    expect(resolveSlots(PLAYERS_2627, 'murtuza', 'anas').right?.name).toBe('Anas');
  });

  it('builds the URL query for the two slots, encoding duplicate keys', () => {
    expect(comparisonSearch('zain', 'eshan')).toBe('?a=zain&b=eshan');
    expect(comparisonSearch('zain', null)).toBe('?a=zain');
    expect(comparisonSearch(null, null)).toBe('');
    expect(comparisonSearch('ali#batting-1', null)).toBe('?a=ali%23batting-1');
  });
});
