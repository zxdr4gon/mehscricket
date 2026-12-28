import type { BattingRecord, BowlingRecord, MatchRecord } from '../../data/types';
import { sortMatchesNewestFirst } from './matches';
import { foursAndSixes, leaderboard, measureOf, type LeaderboardEntry } from './stats';

/**
 * Homepage figures. Everything here is derived from the same pipeline data and rules as the
 * statistics pages. Nothing is estimated, and blank or invalid values are never counted as zero.
 */

export interface TeamRecord {
  /** Matches with a recorded result (won, lost, tied or no result). */
  recorded: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  /** Matches whose Result cell is blank or not recognised. */
  unrecorded: number;
}

/** Win/loss record from the authoritative Result column. Never inferred from scores. */
export function teamRecord(matches: readonly MatchRecord[]): TeamRecord {
  const record: TeamRecord = { recorded: 0, won: 0, lost: 0, tied: 0, noResult: 0, unrecorded: 0 };
  for (const match of matches) {
    if (match.result.kind !== 'value') {
      record.unrecorded += 1;
      continue;
    }
    switch (match.result.value) {
      case 'WIN':
        record.won += 1;
        break;
      case 'LOSS':
        record.lost += 1;
        break;
      case 'TIE':
        record.tied += 1;
        break;
      case 'NO RESULT':
        record.noResult += 1;
        break;
    }
  }
  record.recorded = record.won + record.lost + record.tied + record.noResult;
  return record;
}

/** Newest matches first. Matches are shown exactly as supplied. */
export function recentMatches(matches: readonly MatchRecord[], limit = 5): MatchRecord[] {
  return sortMatchesNewestFirst(matches).slice(0, limit);
}

export interface SeasonRecord {
  label: string;
  /** Source text of the record value, e.g. "35" or "3.63". */
  value: string;
  /** Players who share the record value, in name order. */
  players: string[];
  /** Short explanation of what the record measures. */
  detail: string;
}

const HIGHEST_SCORE = (r: BattingRecord) => measureOf(r.highScore);
const WICKETS = (r: BowlingRecord) => measureOf(r.wickets);
const ECONOMY = (r: BowlingRecord) => measureOf(r.economy);

function topRecord(
  label: string,
  detail: string,
  entries: LeaderboardEntry[],
): SeasonRecord | null {
  if (entries.length === 0) return null;
  const best = entries[0];
  const players = entries.filter((e) => e.value === best.value).map((e) => e.player);
  return { label, value: best.text, players, detail };
}

/**
 * Season records: the single best value for each measure, with ties listed. A measure with no
 * valid values gives no record rather than a placeholder.
 */
export function seasonRecords(
  batting: BattingRecord[],
  bowling: BowlingRecord[],
): SeasonRecord[] {
  const records = [
    topRecord(
      'Highest score',
      'Highest individual innings total',
      leaderboard(batting, HIGHEST_SCORE, 'high', { limit: batting.length }),
    ),
    topRecord(
      'Most wickets',
      'Wickets taken across the season',
      leaderboard(bowling, WICKETS, 'high', { limit: bowling.length }),
    ),
    topRecord(
      'Best economy',
      'Lowest runs conceded per over',
      leaderboard(bowling, ECONOMY, 'low', { limit: bowling.length }),
    ),
    topRecord(
      'Most boundaries',
      'Fours plus sixes, for players with both recorded',
      leaderboard(batting, foursAndSixes, 'high', { limit: batting.length }),
    ),
  ];
  return records.filter((r): r is SeasonRecord => r !== null);
}
