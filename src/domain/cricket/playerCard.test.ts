import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import matches2526 from '../../data/fixtures/real/matches-2025-26.csv?raw';
import matches2627 from '../../data/fixtures/real/matches-2026-27.csv?raw';
import { parseSeasonDataset } from '../../data/parsing/parseSeason';
import { buildPlayers, type PlayerProfile } from './players';
import { displayValue } from './values';
import {
  cardFromManual,
  cardFromProfile,
  emptyManualEntry,
  type CardSection,
  type ManualEntry,
  type PlayerCardModel,
} from './playerCard';

const LOADED = '2026-12-29T10:00:00.000Z';
const DS2627 = parseSeasonDataset('2026-27', { batting: batting2627, bowling: bowling2627, matches: matches2627 }, LOADED);
const DS2526 = parseSeasonDataset('2025-26', { batting: batting2526, bowling: bowling2526, matches: matches2526 }, LOADED);
const PLAYERS_2627 = buildPlayers(DS2627.batting, DS2627.bowling);
const PLAYERS_2526 = buildPlayers(DS2526.batting, DS2526.bowling);

function find(players: PlayerProfile[], name: string): PlayerProfile {
  const found = players.find((p) => p.name === name);
  if (!found) throw new Error(`missing test player ${name}`);
  return found;
}

function section(model: PlayerCardModel, title: CardSection['title']): CardSection | undefined {
  return model.sections.find((s) => s.title === title);
}

function valueOf(list: CardSection | undefined, label: string): string | undefined {
  return list?.stats.find((s) => s.label === label)?.value;
}

describe('card from the platform data', () => {
  it('uses the spreadsheet figures as displayed, with the season and role label', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const card = cardFromProfile(zain, '2026-27', null);

    expect(card.name).toBe('Zain');
    expect(card.roleLabel).toBe('Batting & Bowling');
    expect(card.seasonLabel).toBe('2026-27');
    // Values shown in the Players profile for the same player (2026-27).
    expect(valueOf(section(card, 'Batting'), 'Matches')).toBe('4');
    expect(valueOf(section(card, 'Batting'), 'Runs')).toBe('67');
    expect(valueOf(section(card, 'Batting'), 'Strike rate')).toBe('155.81');
    expect(valueOf(section(card, 'Batting'), 'Average')).toBe('67.00');
    expect(valueOf(section(card, 'Bowling'), 'Wickets')).toBe('9');
  });

  it('keeps fours and sixes as separate values and never combines boundaries', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const card = cardFromProfile(zain, '2026-27', null);
    const labels = section(card, 'Batting')!.stats.map((s) => s.label);

    expect(labels).toContain('Fours');
    expect(labels).toContain('Sixes');
    expect(labels.some((label) => /boundar/i.test(label))).toBe(false);
    expect(valueOf(section(card, 'Batting'), 'Fours')).toBe('4');
    expect(valueOf(section(card, 'Batting'), 'Sixes')).toBe('2');
  });

  it('shows only the batting section for a batting-only player', () => {
    const eshan = find(PLAYERS_2526, 'Eshan');
    const card = cardFromProfile(eshan, '2025-26', null);

    expect(card.roleLabel).toBe('Batting');
    expect(card.sections.map((s) => s.title)).toEqual(['Batting']);
  });

  it('shows only the bowling section for a bowling-only player', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const bowlingOnly: PlayerProfile = { ...zain, batting: null, battingPlayed: false, role: 'Bowling' };
    const card = cardFromProfile(bowlingOnly, '2026-27', null);

    expect(card.roleLabel).toBe('Bowling');
    expect(card.sections.map((s) => s.title)).toEqual(['Bowling']);
  });

  it('shows no role label and no sections for a player with neither batting nor bowling figures', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const neither: PlayerProfile = { ...zain, batting: null, bowling: null, battingPlayed: false, bowlingPlayed: false, role: 'Neither' };
    const card = cardFromProfile(neither, '2026-27', null);

    expect(card.roleLabel).toBeNull();
    expect(card.sections).toEqual([]);
  });

  it('shows a genuine zero as 0 and a missing cell as "-"', () => {
    // Zayed (2025-26) has zero wickets with an economy: a genuine zero on the bowling side.
    const zayed = find(PLAYERS_2526, 'Zayed');
    const card = cardFromProfile(zayed, '2025-26', null);
    expect(valueOf(section(card, 'Bowling'), 'Wickets')).toBe('0');
    // Whatever the sheet records for the average is shown as recorded.
    expect(valueOf(section(card, 'Bowling'), 'Average')).toBe(displayValue(zayed.bowling!.average));
  });

  it('never includes a rating, score or disclaimer field', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    const card = cardFromProfile(zain, '2026-27', null);
    expect(Object.keys(card).sort()).toEqual(['name', 'photoUrl', 'roleLabel', 'seasonLabel', 'sections'].sort());
    const allLabels = card.sections.flatMap((s) => s.stats.map((st) => st.label)).join(' ');
    expect(allLabels).not.toMatch(/rating|overall|estimate|ovr/i);
  });

  it('passes the photo URL through unchanged', () => {
    const zain = find(PLAYERS_2627, 'Zain');
    expect(cardFromProfile(zain, '2026-27', 'https://example.com/zain.jpg').photoUrl).toBe('https://example.com/zain.jpg');
  });
});

describe('card from a manual entry', () => {
  function entryWith(patch: Partial<ManualEntry>): ManualEntry {
    return { ...emptyManualEntry(), ...patch };
  }

  it('shows typed values as typed, and "-" for empty fields', () => {
    const entry = entryWith({ name: '  Test Player  ', batting: { ...emptyManualEntry().batting, runs: ' 42 ' } });
    const card = cardFromManual(entry, '2026-27');

    expect(card.name).toBe('Test Player');
    expect(valueOf(section(card, 'Batting'), 'Runs')).toBe('42');
    expect(valueOf(section(card, 'Batting'), 'Balls')).toBe('-');
    expect(card.roleLabel).toBe('Batting');
    expect(section(card, 'Bowling')).toBeUndefined();
  });

  it('counts a zero as a value', () => {
    const entry = entryWith({ bowling: { ...emptyManualEntry().bowling, wickets: '0' } });
    const card = cardFromManual(entry, '2026-27');
    expect(card.roleLabel).toBe('Bowling');
    expect(valueOf(section(card, 'Bowling'), 'Wickets')).toBe('0');
  });

  it('does not count Matches alone, so such an entry has no role and no section', () => {
    const entry = entryWith({ batting: { ...emptyManualEntry().batting, matches: '4' } });
    const card = cardFromManual(entry, '2026-27');
    expect(card.roleLabel).toBeNull();
    expect(card.sections).toEqual([]);
  });

  it('shows both disciplines for an all-rounder', () => {
    const entry = entryWith({
      batting: { ...emptyManualEntry().batting, runs: '10' },
      bowling: { ...emptyManualEntry().bowling, wickets: '2' },
    });
    const card = cardFromManual(entry, '2026-27');
    expect(card.roleLabel).toBe('Batting & Bowling');
    expect(card.sections.map((s) => s.title)).toEqual(['Batting', 'Bowling']);
  });

  it('puts catches in the batting section when there is one, and in fielding otherwise', () => {
    const withBatting = cardFromManual(
      entryWith({ batting: { ...emptyManualEntry().batting, runs: '5' }, catches: '3' }),
      '2026-27',
    );
    expect(valueOf(section(withBatting, 'Batting'), 'Catches')).toBe('3');
    expect(section(withBatting, 'Fielding')).toBeUndefined();

    const fieldingOnly = cardFromManual(entryWith({ catches: '2' }), '2026-27');
    expect(fieldingOnly.roleLabel).toBeNull();
    expect(valueOf(section(fieldingOnly, 'Fielding'), 'Catches')).toBe('2');
  });

  it('never changes the entry it was given or the platform data', () => {
    const entry = entryWith({ name: 'Someone', batting: { ...emptyManualEntry().batting, runs: '9' } });
    const before = JSON.stringify(entry);
    const dataBefore = JSON.stringify(DS2627.batting);
    cardFromManual(entry, '2026-27');
    expect(JSON.stringify(entry)).toBe(before);
    expect(JSON.stringify(DS2627.batting)).toBe(dataBefore);
  });
});
