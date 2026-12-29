import { roleFrom, type PlayerProfile, type PlayerRole } from './players';
import { displayValue } from './values';

/** One statistic on the card. The value is the text shown; nothing is recalculated. */
export interface CardStat {
  label: string;
  value: string;
}

export interface CardSection {
  title: 'Batting' | 'Bowling' | 'Fielding';
  stats: CardStat[];
}

export interface PlayerCardModel {
  name: string;
  /** Null for a player with neither batting nor bowling figures: no role label is shown. */
  roleLabel: string | null;
  seasonLabel: string;
  /** A URL the image element can load, or null for the initials fallback. */
  photoUrl: string | null;
  sections: CardSection[];
}

/** Statistics a manual entry can hold, in display order. Keys are the entry's field names. */
export const MANUAL_BATTING_FIELDS = [
  { key: 'matches', label: 'Matches' },
  { key: 'innings', label: 'Innings' },
  { key: 'runs', label: 'Runs' },
  { key: 'balls', label: 'Balls' },
  { key: 'strikeRate', label: 'Strike rate' },
  { key: 'average', label: 'Average' },
  { key: 'notOuts', label: 'Not outs' },
  { key: 'highScore', label: 'Highest score' },
  { key: 'fours', label: 'Fours' },
  { key: 'sixes', label: 'Sixes' },
] as const;

export const MANUAL_BOWLING_FIELDS = [
  { key: 'matches', label: 'Matches' },
  { key: 'innings', label: 'Innings' },
  { key: 'wickets', label: 'Wickets' },
  { key: 'overs', label: 'Overs' },
  { key: 'runsConceded', label: 'Runs conceded' },
  { key: 'economy', label: 'Economy' },
  { key: 'average', label: 'Average' },
  { key: 'strikeRate', label: 'Strike rate' },
] as const;

/** Fields that count as batting. Matches and Catches do not count, matching the platform rule. */
const BATTING_PARTICIPATION: readonly ManualBattingKey[] = [
  'innings', 'runs', 'balls', 'strikeRate', 'average', 'notOuts', 'highScore', 'fours', 'sixes',
];
// Bowling balls are not shown on the approved bowling card, so for manual entries participation
// counts only the fields that appear on the card.
const BOWLING_PARTICIPATION: readonly ManualBowlingKey[] = [
  'innings', 'wickets', 'overs', 'runsConceded', 'economy', 'average', 'strikeRate',
];

export type ManualBattingKey = (typeof MANUAL_BATTING_FIELDS)[number]['key'];
export type ManualBowlingKey = (typeof MANUAL_BOWLING_FIELDS)[number]['key'];

/** Typed values, kept as text exactly as entered. Empty string means not entered. */
export interface ManualEntry {
  name: string;
  /** An object URL for a photo chosen on this page, or null. */
  photoUrl: string | null;
  batting: Record<ManualBattingKey, string>;
  bowling: Record<ManualBowlingKey, string>;
  catches: string;
}

export function emptyManualEntry(): ManualEntry {
  return {
    name: '',
    photoUrl: null,
    batting: Object.fromEntries(MANUAL_BATTING_FIELDS.map((f) => [f.key, ''])) as Record<ManualBattingKey, string>,
    bowling: Object.fromEntries(MANUAL_BOWLING_FIELDS.map((f) => [f.key, ''])) as Record<ManualBowlingKey, string>,
    catches: '',
  };
}

/**
 * Card for a player from the platform's data. Uses the same participation rules as the Players
 * page, so a player counted as batting here is the same player counted as batting everywhere.
 */
export function cardFromProfile(profile: PlayerProfile, seasonLabel: string, photoUrl: string | null): PlayerCardModel {
  const sections: CardSection[] = [];
  const bat = profile.batting;
  const bowl = profile.bowling;

  if (profile.battingPlayed && bat) {
    sections.push({
      title: 'Batting',
      stats: [
        { label: 'Matches', value: displayValue(bat.matches) },
        { label: 'Innings', value: displayValue(bat.innings) },
        { label: 'Runs', value: displayValue(bat.runs) },
        { label: 'Balls', value: displayValue(bat.balls) },
        { label: 'Strike rate', value: displayValue(bat.strikeRate) },
        { label: 'Average', value: displayValue(bat.average) },
        { label: 'Not outs', value: displayValue(bat.notOuts) },
        { label: 'Highest score', value: displayValue(bat.highScore) },
        { label: 'Fours', value: displayValue(bat.fours) },
        { label: 'Sixes', value: displayValue(bat.sixes) },
      ],
    });
  }

  if (profile.bowlingPlayed && bowl) {
    sections.push({
      title: 'Bowling',
      stats: [
        { label: 'Matches', value: displayValue(bowl.matches) },
        { label: 'Innings', value: displayValue(bowl.innings) },
        { label: 'Wickets', value: displayValue(bowl.wickets) },
        { label: 'Overs', value: displayValue(bowl.overs) },
        { label: 'Runs conceded', value: displayValue(bowl.runsConceded) },
        { label: 'Economy', value: displayValue(bowl.economy) },
        { label: 'Average', value: displayValue(bowl.average) },
        { label: 'Strike rate', value: displayValue(bowl.strikeRate) },
      ],
    });
  }

  // Catches are recorded on the batting sheet only. They sit in the batting section when there is
  // one, otherwise in their own fielding section.
  if (bat && bat.catches.kind === 'value') {
    addCatches(sections, displayValue(bat.catches));
  }

  return {
    name: profile.name,
    roleLabel: labelFor(profile.role),
    seasonLabel,
    photoUrl,
    sections,
  };
}

/**
 * Card for a manual entry. Values are shown as typed. A section appears only when its figures
 * count under the same participation rule as the platform (Matches alone does not count).
 */
export function cardFromManual(entry: ManualEntry, seasonLabel: string): PlayerCardModel {
  const battingDid = BATTING_PARTICIPATION.some((key) => entry.batting[key].trim() !== '');
  const bowlingDid = BOWLING_PARTICIPATION.some((key) => entry.bowling[key].trim() !== '');
  const sections: CardSection[] = [];

  if (battingDid) {
    sections.push({
      title: 'Batting',
      stats: MANUAL_BATTING_FIELDS.map((f) => ({ label: f.label, value: shown(entry.batting[f.key]) })),
    });
  }
  if (bowlingDid) {
    sections.push({
      title: 'Bowling',
      stats: MANUAL_BOWLING_FIELDS.map((f) => ({ label: f.label, value: shown(entry.bowling[f.key]) })),
    });
  }
  if (entry.catches.trim() !== '') {
    addCatches(sections, shown(entry.catches));
  }

  return {
    name: entry.name.trim(),
    roleLabel: labelFor(roleFrom(battingDid, bowlingDid)),
    seasonLabel,
    photoUrl: entry.photoUrl,
    sections,
  };
}

function addCatches(sections: CardSection[], value: string): void {
  const batting = sections.find((section) => section.title === 'Batting');
  if (batting) {
    batting.stats.push({ label: 'Catches', value });
  } else {
    sections.push({ title: 'Fielding', stats: [{ label: 'Catches', value }] });
  }
}

function labelFor(role: PlayerRole): string | null {
  return role === 'Neither' ? null : role;
}

function shown(text: string): string {
  const trimmed = text.trim();
  return trimmed === '' ? '-' : trimmed;
}

