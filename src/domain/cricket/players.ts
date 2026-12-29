import type { BattingRecord, BowlingRecord } from '../../data/types';
import { compareSortValues } from './sorting';
import { valueOrNull, type ParsedValue } from './values';

/**
 * Labels come only from meaningful recorded figures. A row whose cells are all blank or "-" does
 * not establish participation, and a row that contains only a Matches value does not either.
 * "Neither" means the player has no meaningful figures in either discipline.
 */
export type PlayerRole = 'Batting' | 'Bowling' | 'Batting & Bowling' | 'Neither';

export interface PlayerProfile {
  /** URL key: trimmed, lowercase name. Suffixed when the source has duplicate names. */
  key: string;
  name: string;
  role: PlayerRole;
  photoUrl: string | null;
  /** The batting row, kept for catches even when batting did not count as played. */
  batting: BattingRecord | null;
  bowling: BowlingRecord | null;
  /** True when the batting row carries meaningful batting figures. */
  battingPlayed: boolean;
  /** True when the bowling row carries meaningful bowling figures (a genuine zero counts). */
  bowlingPlayed: boolean;
  /** True when the source has more than one row with this name; those rows are not merged. */
  ambiguous: boolean;
}

/** Trim, collapse spaces and lowercase. Used to link batting and bowling rows by name. */
export function playerKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function hasValue(cell: ParsedValue<number>): boolean {
  return cell.kind === 'value';
}

/** Meaningful batting figures. Matches, Catches and 10s are not used to establish batting. */
export function battingPlayed(row: BattingRecord | null): boolean {
  if (!row) return false;
  return [row.innings, row.runs, row.balls, row.strikeRate, row.average, row.notOuts, row.highScore, row.fours, row.sixes].some(
    hasValue,
  );
}

/** Meaningful bowling figures. A genuine zero (for example zero wickets with an economy) counts. */
export function bowlingPlayed(row: BowlingRecord | null): boolean {
  if (!row) return false;
  return [row.innings, row.wickets, row.balls, row.overs, row.runsConceded, row.economy, row.average, row.strikeRate].some(
    hasValue,
  );
}

export function roleFrom(battingDid: boolean, bowlingDid: boolean): PlayerRole {
  if (battingDid && bowlingDid) return 'Batting & Bowling';
  if (battingDid) return 'Batting';
  if (bowlingDid) return 'Bowling';
  return 'Neither';
}

function profileOf(
  fields: Pick<PlayerProfile, 'key' | 'name' | 'photoUrl' | 'batting' | 'bowling' | 'ambiguous'>,
): PlayerProfile {
  const battingDid = battingPlayed(fields.batting);
  const bowlingDid = bowlingPlayed(fields.bowling);
  return {
    ...fields,
    battingPlayed: battingDid,
    bowlingPlayed: bowlingDid,
    role: roleFrom(battingDid, bowlingDid),
  };
}

/**
 * Builds the season's player directory from the batting and bowling sheets. A player is linked
 * only by an exact (trimmed, case-insensitive) name. If a sheet repeats a name, those rows are
 * kept separate and flagged rather than guessed into one person.
 */
export function buildPlayers(batting: readonly BattingRecord[], bowling: readonly BowlingRecord[]): PlayerProfile[] {
  const battingByKey = groupBy(batting, (r) => playerKey(r.player));
  const bowlingByKey = groupBy(bowling, (r) => playerKey(r.player));
  const keys = new Set([...battingByKey.keys(), ...bowlingByKey.keys()]);
  const profiles: PlayerProfile[] = [];

  for (const key of keys) {
    const b = battingByKey.get(key) ?? [];
    const w = bowlingByKey.get(key) ?? [];
    const duplicated = b.length > 1 || w.length > 1;

    if (!duplicated) {
      const bat = b[0] ?? null;
      const bowl = w[0] ?? null;
      profiles.push(
        profileOf({
          key,
          name: (bat ?? bowl)!.player.trim(),
          photoUrl: bat?.photoUrl ?? null,
          batting: bat,
          bowling: bowl,
          ambiguous: false,
        }),
      );
      continue;
    }

    // Duplicate names: one separate, flagged entry per source row. Nothing is merged.
    b.forEach((row, i) =>
      profiles.push(
        profileOf({
          key: `${key}#batting-${i + 1}`,
          name: row.player.trim(),
          photoUrl: row.photoUrl,
          batting: row,
          bowling: null,
          ambiguous: true,
        }),
      ),
    );
    w.forEach((row, i) =>
      profiles.push(
        profileOf({
          key: `${key}#bowling-${i + 1}`,
          name: row.player.trim(),
          photoUrl: null,
          batting: null,
          bowling: row,
          ambiguous: true,
        }),
      ),
    );
  }
  return profiles;
}

function groupBy<T>(rows: readonly T[], keyOf: (row: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const key = keyOf(row);
    const list = map.get(key);
    if (list) list.push(row);
    else map.set(key, [row]);
  }
  return map;
}

export type PlayerSort = 'name' | 'runs' | 'wickets' | 'catches';

export const PLAYER_SORTS: readonly { value: PlayerSort; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'runs', label: 'Runs' },
  { value: 'wickets', label: 'Wickets' },
  { value: 'catches', label: 'Catches' },
];

/** Headline value for a sort. Missing values are null and always sort last. */
function sortValue(player: PlayerProfile, sort: PlayerSort): number | string | null {
  switch (sort) {
    case 'name':
      return player.name.toLowerCase();
    case 'runs':
      return player.battingPlayed && player.batting ? valueOrNull(player.batting.runs) : null;
    case 'wickets':
      return player.bowlingPlayed && player.bowling ? valueOrNull(player.bowling.wickets) : null;
    case 'catches':
      return player.batting ? valueOrNull(player.batting.catches) : null;
  }
}

/** Accent- and case-insensitive name search. An empty query matches everyone. */
function matchesQuery(player: PlayerProfile, query: string): boolean {
  const q = query.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (q === '') return true;
  return player.name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').includes(q);
}

/**
 * Search and sort together: the query filters first, then the chosen sort orders the result.
 * Numeric sorts are highest first; name sort is A to Z. Ties are ordered by name.
 */
export function filterAndSortPlayers(
  players: readonly PlayerProfile[],
  query: string,
  sort: PlayerSort,
): PlayerProfile[] {
  const direction = sort === 'name' ? 'asc' : 'desc';
  return players
    .filter((p) => matchesQuery(p, query))
    .sort((a, b) => {
      const va = sortValue(a, sort);
      const vb = sortValue(b, sort);
      const byValue = compareSortValues(va, vb, direction);
      if (byValue !== 0) return byValue;
      return a.name.localeCompare(b.name);
    });
}
