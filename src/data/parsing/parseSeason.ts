import { mapMatchResult } from '../../domain/cricket/result';
import { parseOvers } from '../../domain/cricket/overs';
import { parseScore } from '../../domain/cricket/score';
import { parseNumber, type ParsedValue } from '../../domain/cricket/values';
import type {
  BattingRecord,
  BowlingRecord,
  DataIssue,
  MatchRecord,
  SeasonDataset,
  SheetName,
  SourceTexts,
} from '../types';
import { BATTING_LAYOUT, BOWLING_LAYOUT, MATCHES_LAYOUT } from './layouts';
import {
  cleanName,
  isBlankRow,
  parseCsvRows,
  readRow,
  validateHeaders,
} from './csvRows';

/** Records a cell-level problem without stopping the parse. */
function note<T>(
  issues: DataIssue[],
  sheet: SheetName,
  row: number,
  column: string,
  parsed: ParsedValue<T>,
): ParsedValue<T> {
  if (parsed.kind === 'invalid') {
    issues.push({ sheet, row, column, message: `Invalid value "${parsed.raw}"` });
  }
  return parsed;
}

/** Only http(s) URLs are accepted as photos; anything else falls back to initials. */
export function parsePhotoUrl(raw: string): string | null {
  const text = raw.trim();
  if (text === '') return null;
  try {
    const url = new URL(text);
    return url.protocol === 'https:' || url.protocol === 'http:' ? text : null;
  } catch {
    return null;
  }
}

/** Strict YYYY-MM-DD that is a real calendar date. */
export function parseIsoDate(raw: string): string | null {
  const text = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const parsed = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text ? null : text;
}

export function parseBattingSheet(text: string, issues: DataIssue[]): BattingRecord[] {
  const rows = parseCsvRows(text);
  validateHeaders(rows, BATTING_LAYOUT, 'Batting');
  const records: BattingRecord[] = [];

  for (let row = BATTING_LAYOUT.dataStartRow; row <= rows.length; row++) {
    const raw = readRow(rows, row, BATTING_LAYOUT);
    if (isBlankRow(raw)) continue;
    const player = cleanName(raw.player);
    if (player === '') {
      issues.push({ sheet: 'batting', row, column: 'B', message: 'Statistics without a player name' });
      continue;
    }
    const int = (field: string, column: string) =>
      note(issues, 'batting', row, column, parseNumber(raw[field], 'integer'));
    const dec = (field: string, column: string) =>
      note(issues, 'batting', row, column, parseNumber(raw[field], 'decimal'));

    records.push({
      row,
      player,
      matches: int('matches', 'C'),
      innings: int('innings', 'D'),
      runs: int('runs', 'E'),
      balls: int('balls', 'F'),
      strikeRate: dec('strikeRate', 'G'),
      average: dec('average', 'H'),
      notOuts: int('notOuts', 'I'),
      fours: int('fours', 'J'),
      sixes: int('sixes', 'K'),
      tens: int('tens', 'L'),
      highScore: int('highScore', 'M'),
      catches: int('catches', 'N'),
      photoUrl: parsePhotoUrl(raw.photoUrl),
    });
  }
  return records;
}

export function parseBowlingSheet(text: string, issues: DataIssue[]): BowlingRecord[] {
  const rows = parseCsvRows(text);
  validateHeaders(rows, BOWLING_LAYOUT, 'Bowling');
  const records: BowlingRecord[] = [];

  for (let row = BOWLING_LAYOUT.dataStartRow; row <= rows.length; row++) {
    const raw = readRow(rows, row, BOWLING_LAYOUT);
    if (isBlankRow(raw)) continue;
    const player = cleanName(raw.player);
    if (player === '') {
      issues.push({ sheet: 'bowling', row, column: 'B', message: 'Statistics without a player name' });
      continue;
    }
    const int = (field: string, column: string) =>
      note(issues, 'bowling', row, column, parseNumber(raw[field], 'integer'));
    const dec = (field: string, column: string) =>
      note(issues, 'bowling', row, column, parseNumber(raw[field], 'decimal'));

    records.push({
      row,
      player,
      matches: int('matches', 'C'),
      innings: int('innings', 'D'),
      wickets: int('wickets', 'E'),
      balls: int('balls', 'F'),
      overs: note(issues, 'bowling', row, 'G', parseOvers(raw.overs)),
      runsConceded: int('runsConceded', 'H'),
      economy: dec('economy', 'I'),
      average: dec('average', 'J'),
      strikeRate: dec('strikeRate', 'K'),
    });
  }
  return records;
}

/**
 * MatchHistory. Column J (Notes) is never read: it is not part of MATCHES_LAYOUT.
 */
export function parseMatchesSheet(text: string, issues: DataIssue[]): MatchRecord[] {
  const rows = parseCsvRows(text);
  validateHeaders(rows, MATCHES_LAYOUT, 'MatchHistory');
  const records: MatchRecord[] = [];

  for (let row = MATCHES_LAYOUT.dataStartRow; row <= rows.length; row++) {
    const raw = readRow(rows, row, MATCHES_LAYOUT);
    if (isBlankRow(raw)) continue;

    const date = parseIsoDate(raw.date);
    if (date === null) {
      issues.push({ sheet: 'matches', row, column: 'C', message: `Invalid or missing date "${raw.date.trim()}"` });
    }
    const opponent = cleanName(raw.opponent);
    if (opponent === '') {
      issues.push({ sheet: 'matches', row, column: 'D', message: 'Match without an opponent' });
    }

    const result = mapMatchResult(raw.result);
    if (result.kind === 'invalid') {
      issues.push({ sheet: 'matches', row, column: 'E', message: `Unrecognised result "${result.raw}"` });
    }

    records.push({
      row,
      date,
      opponent: opponent === '' ? null : opponent,
      result,
      score: parseScore(raw.score),
      overs: note(issues, 'matches', row, 'G', parseOvers(raw.overs)),
      opponentScore: parseScore(raw.opponentScore),
      opponentOvers: note(issues, 'matches', row, 'I', parseOvers(raw.opponentOvers)),
    });
  }
  return records;
}

/** Builds a validated dataset for one season from its three CSV texts. Throws on a bad header. */
export function parseSeasonDataset(
  seasonId: string,
  texts: SourceTexts,
  loadedAt: string,
): SeasonDataset {
  const issues: DataIssue[] = [];
  return {
    seasonId,
    batting: parseBattingSheet(texts.batting, issues),
    bowling: parseBowlingSheet(texts.bowling, issues),
    matches: parseMatchesSheet(texts.matches, issues),
    issues,
    loadedAt,
  };
}
