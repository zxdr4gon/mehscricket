import type { BattingRecord, BowlingRecord } from '../../data/types';
import { playerKey, type PlayerProfile } from './players';
import { displayValue, valueOrNull, type ParsedValue } from './values';

/**
 * Two-player comparison rules (docs/00 section 13, DECISIONS 2026-12-29).
 * Values are the spreadsheet's supplied figures and are never recalculated, except that a bowling
 * average or strike rate with zero wickets is treated as unavailable, as on the player profile.
 * The 10s column is not used anywhere in comparisons.
 */

export type Section = 'Batting' | 'Bowling' | 'Fielding';

/** higher / lower: which value is favourable. none: volume or neutral statistics, never highlighted. */
export type Direction = 'high' | 'low' | 'none';

export interface CompareStat {
  label: string;
  section: Section;
  direction: Direction;
  read: (player: PlayerProfile) => ParsedValue<number> | null;
}

function battingCell(pick: (row: BattingRecord) => ParsedValue<number>) {
  return (p: PlayerProfile) => (p.battingPlayed && p.batting ? pick(p.batting) : null);
}

function bowlingCell(pick: (row: BowlingRecord) => ParsedValue<number>) {
  return (p: PlayerProfile) => (p.bowlingPlayed && p.bowling ? pick(p.bowling) : null);
}

/** Bowling average and strike rate are unavailable when no wickets were taken (profile rule). */
function bowlingWicketRate(pick: (row: BowlingRecord) => ParsedValue<number>) {
  return (p: PlayerProfile) => {
    if (!p.bowlingPlayed || !p.bowling) return null;
    const wk = p.bowling.wickets;
    if (wk.kind === 'value' && wk.value === 0) return null;
    return pick(p.bowling);
  };
}

export const BATTING_STATS: readonly CompareStat[] = [
  { label: 'Matches', section: 'Batting', direction: 'none', read: battingCell((r) => r.matches) },
  { label: 'Innings', section: 'Batting', direction: 'none', read: battingCell((r) => r.innings) },
  { label: 'Runs', section: 'Batting', direction: 'high', read: battingCell((r) => r.runs) },
  { label: 'Balls', section: 'Batting', direction: 'none', read: battingCell((r) => r.balls) },
  { label: 'Strike rate', section: 'Batting', direction: 'high', read: battingCell((r) => r.strikeRate) },
  { label: 'Average', section: 'Batting', direction: 'high', read: battingCell((r) => r.average) },
  { label: 'Not outs', section: 'Batting', direction: 'none', read: battingCell((r) => r.notOuts) },
  { label: 'Highest score', section: 'Batting', direction: 'high', read: battingCell((r) => r.highScore) },
  { label: 'Fours', section: 'Batting', direction: 'high', read: battingCell((r) => r.fours) },
  { label: 'Sixes', section: 'Batting', direction: 'high', read: battingCell((r) => r.sixes) },
];

export const BOWLING_STATS: readonly CompareStat[] = [
  { label: 'Matches', section: 'Bowling', direction: 'none', read: bowlingCell((r) => r.matches) },
  { label: 'Innings', section: 'Bowling', direction: 'none', read: bowlingCell((r) => r.innings) },
  { label: 'Wickets', section: 'Bowling', direction: 'high', read: bowlingCell((r) => r.wickets) },
  { label: 'Overs', section: 'Bowling', direction: 'none', read: bowlingCell((r) => r.overs) },
  { label: 'Runs conceded', section: 'Bowling', direction: 'none', read: bowlingCell((r) => r.runsConceded) },
  { label: 'Economy', section: 'Bowling', direction: 'low', read: bowlingCell((r) => r.economy) },
  { label: 'Average', section: 'Bowling', direction: 'low', read: bowlingWicketRate((r) => r.average) },
  { label: 'Strike rate', section: 'Bowling', direction: 'low', read: bowlingWicketRate((r) => r.strikeRate) },
];

export const FIELDING_STATS: readonly CompareStat[] = [
  // Catches are recorded on the batting sheet only, so they come from the batting row.
  { label: 'Catches', section: 'Fielding', direction: 'high', read: (p) => (p.batting ? p.batting.catches : null) },
];

export function statsFor(section: Section): readonly CompareStat[] {
  if (section === 'Batting') return BATTING_STATS;
  if (section === 'Bowling') return BOWLING_STATS;
  return FIELDING_STATS;
}

export interface StatComparison {
  leftText: string;
  rightText: string;
  /** Which side has the favourable value, or null when none is highlighted. */
  better: 'left' | 'right' | null;
}

function numberOf(player: PlayerProfile | null, stat: CompareStat): number | null {
  if (!player) return null;
  const cell = stat.read(player);
  return cell ? valueOrNull(cell) : null;
}

function textOf(player: PlayerProfile | null, stat: CompareStat): string {
  // An empty slot shows its selector prompt, not a column of dashes.
  if (!player) return '';
  const cell = stat.read(player);
  return cell ? displayValue(cell) : '-';
}

/**
 * Side-by-side values for one statistic. A highlight appears only when both values are valid
 * numbers, they differ, and the statistic has a direction. Missing, invalid and equal values
 * are never highlighted, and a missing value is never treated as zero.
 */
export function compareStat(left: PlayerProfile | null, right: PlayerProfile | null, stat: CompareStat): StatComparison {
  const leftText = textOf(left, stat);
  const rightText = textOf(right, stat);
  const lv = numberOf(left, stat);
  const rv = numberOf(right, stat);
  let better: StatComparison['better'] = null;
  if (lv !== null && rv !== null && lv !== rv && stat.direction !== 'none') {
    if (stat.direction === 'high') better = lv > rv ? 'left' : 'right';
    else better = lv < rv ? 'left' : 'right';
  }
  return { leftText, rightText, better };
}

/** Sections to show: batting or bowling only when a selected player has figures in it; fielding whenever someone is selected. */
export function sectionsFor(left: PlayerProfile | null, right: PlayerProfile | null): Section[] {
  const selected = [left, right].filter((p): p is PlayerProfile => p !== null);
  if (selected.length === 0) return [];
  const sections: Section[] = [];
  if (selected.some((p) => p.battingPlayed)) sections.push('Batting');
  if (selected.some((p) => p.bowlingPlayed)) sections.push('Bowling');
  sections.push('Fielding');
  return sections;
}

/**
 * Plain numbered labels for selectors. The first player with a name keeps the name; later players
 * with the same name are numbered "Ali 2", "Ali 3". Nothing else is added.
 */
export function labelPlayers(players: readonly PlayerProfile[]): Map<string, string> {
  const seen = new Map<string, number>();
  const labels = new Map<string, string>();
  for (const player of players) {
    const k = playerKey(player.name);
    const n = (seen.get(k) ?? 0) + 1;
    seen.set(k, n);
    labels.set(player.key, n === 1 ? player.name : `${player.name} ${n}`);
  }
  return labels;
}

/**
 * Resolves the two slots against the current season's players. Unknown keys become empty slots,
 * and the same player cannot fill both slots (the second slot is cleared).
 */
export function resolveSlots(
  players: readonly PlayerProfile[],
  a: string | null,
  b: string | null,
): { left: PlayerProfile | null; right: PlayerProfile | null } {
  const left = a ? (players.find((p) => p.key === a) ?? null) : null;
  let right = b ? (players.find((p) => p.key === b) ?? null) : null;
  if (right && left && right.key === left.key) right = null;
  return { left, right };
}

/** Query string for the two slots: "?a=..&b=..", omitting empty slots. Empty string when both are empty. */
export function comparisonSearch(leftKey: string | null, rightKey: string | null): string {
  const params = new URLSearchParams();
  if (leftKey) params.set('a', leftKey);
  if (rightKey) params.set('b', rightKey);
  const text = params.toString();
  return text ? `?${text}` : '';
}
