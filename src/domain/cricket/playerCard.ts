import { roleFrom, type PlayerProfile, type PlayerRole } from './players';
import { overall, rateAttributes, type Attributes, type BattingFigures, type BowlingFigures, type CardType, type RatingResult } from './rating';
import { parseTypedBalls, parseTypedNumber, rateSheetRows } from './ratingInputs';

/** Everything the card draws. Built from the rating; nothing here is recalculated by the page. */
export interface PlayerCardModel {
  name: string;
  /** "Batting", "Bowling", "Batting & Bowling", or null when the player has no figures. */
  roleLabel: PlayerRole | null;
  seasonLabel: string;
  /** A URL the image element can load, or null for the initials fallback. */
  photoUrl: string | null;
  cardType: CardType;
  attributes: Attributes;
  ovr: number;
  /** Internal validation flags. Never drawn and never shown on the website. */
  flags: string[];
}

export const MANUAL_BATTING_FIELDS = [
  { key: 'innings', label: 'Innings' },
  { key: 'notOuts', label: 'Not outs' },
  { key: 'runs', label: 'Runs' },
  { key: 'balls', label: 'Balls faced' },
  { key: 'strikeRate', label: 'Strike rate' },
  { key: 'average', label: 'Average' },
  { key: 'sixes', label: 'Sixes' },
] as const;

export const MANUAL_BOWLING_FIELDS = [
  { key: 'wickets', label: 'Wickets' },
  { key: 'overs', label: 'Overs' },
  { key: 'runsConceded', label: 'Runs conceded' },
  { key: 'economy', label: 'Economy' },
] as const;

export type ManualBattingKey = (typeof MANUAL_BATTING_FIELDS)[number]['key'];
export type ManualBowlingKey = (typeof MANUAL_BOWLING_FIELDS)[number]['key'];

/** Typed values, kept as text exactly as entered. Empty string means not entered. */
export interface ManualEntry {
  name: string;
  /** An object URL for a photo chosen on this page, or null. */
  photoUrl: string | null;
  batting: Record<ManualBattingKey, string>;
  bowling: Record<ManualBowlingKey, string>;
}

export function emptyManualEntry(): ManualEntry {
  return {
    name: '',
    photoUrl: null,
    batting: Object.fromEntries(MANUAL_BATTING_FIELDS.map((f) => [f.key, ''])) as Record<ManualBattingKey, string>,
    bowling: Object.fromEntries(MANUAL_BOWLING_FIELDS.map((f) => [f.key, ''])) as Record<ManualBowlingKey, string>,
  };
}

function buildModel(
  fields: Omit<PlayerCardModel, 'attributes' | 'ovr' | 'flags'>,
  rating: RatingResult,
): PlayerCardModel {
  return {
    ...fields,
    attributes: rating.attributes,
    ovr: overall(rating.attributes, fields.cardType),
    flags: rating.flags,
  };
}

/** Card for a player from the season's sheets. Uses the same rating rules everywhere. */
export function cardFromProfile(
  profile: PlayerProfile,
  seasonLabel: string,
  photoUrl: string | null,
  cardType: CardType,
): PlayerCardModel {
  const rating = rateSheetRows(profile.batting, profile.bowling);
  return buildModel(
    {
      name: profile.name,
      roleLabel: profile.role === 'Neither' ? null : profile.role,
      seasonLabel,
      photoUrl,
      cardType,
    },
    rating,
  );
}

function typedBatting(entry: ManualEntry): BattingFigures {
  const b = entry.batting;
  return {
    innings: parseTypedNumber(b.innings),
    notOuts: parseTypedNumber(b.notOuts),
    runs: parseTypedNumber(b.runs),
    balls: parseTypedNumber(b.balls),
    strikeRate: parseTypedNumber(b.strikeRate),
    average: parseTypedNumber(b.average),
    sixes: parseTypedNumber(b.sixes),
  };
}

function typedBowling(entry: ManualEntry): BowlingFigures {
  const b = entry.bowling;
  return {
    wickets: parseTypedNumber(b.wickets),
    balls: parseTypedBalls(b.overs),
    runs: parseTypedNumber(b.runsConceded),
    economy: parseTypedNumber(b.economy),
  };
}

/** Typed text that is present but unusable. Internal only, like sheet flags. */
function malformedTyping(entry: ManualEntry): string[] {
  const batting = MANUAL_BATTING_FIELDS.filter((f) => entry.batting[f.key].trim() !== '' && parseTypedNumber(entry.batting[f.key]) === null);
  const bowling = MANUAL_BOWLING_FIELDS.filter((f) => {
    const text = entry.bowling[f.key].trim();
    if (text === '') return false;
    return f.key === 'overs' ? parseTypedBalls(text) === null : parseTypedNumber(text) === null;
  });
  return [...batting.map((f) => `typed:${f.key}`), ...bowling.map((f) => `typed:${f.key}`)];
}

/**
 * Card for a manual entry. Blank fields are missing and take the baseline. The role label comes
 * from the figures typed, using the same rule as the platform (any batting or bowling figure).
 */
export function cardFromManual(entry: ManualEntry, seasonLabel: string, cardType: CardType): PlayerCardModel {
  const battingDid = MANUAL_BATTING_FIELDS.some((f) => entry.batting[f.key].trim() !== '');
  const bowlingDid = MANUAL_BOWLING_FIELDS.some((f) => entry.bowling[f.key].trim() !== '');
  const rating = rateAttributes(battingDid ? typedBatting(entry) : null, bowlingDid ? typedBowling(entry) : null);
  const role = roleFrom(battingDid, bowlingDid);
  return buildModel(
    {
      name: entry.name.trim(),
      roleLabel: role === 'Neither' ? null : role,
      seasonLabel,
      photoUrl: entry.photoUrl,
      cardType,
    },
    { attributes: rating.attributes, flags: [...rating.flags, ...malformedTyping(entry)] },
  );
}
