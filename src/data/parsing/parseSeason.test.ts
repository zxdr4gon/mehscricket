import { describe, expect, it } from 'vitest';
import { headerCells, rowCells, sheetCsv, syntheticTexts } from '../../test/csvBuilders';
import { BATTING_LAYOUT, BOWLING_LAYOUT, MATCHES_LAYOUT } from './layouts';
import { SheetFormatError } from './csvRows';
import {
  parseBattingSheet,
  parseBowlingSheet,
  parseIsoDate,
  parseMatchesSheet,
  parsePhotoUrl,
  parseSeasonDataset,
} from './parseSeason';
import type { DataIssue } from '../types';

// All values in this file are SYNTHETIC and exist only to test layout handling.

describe('layout handling', () => {
  it('reads batting from row 5 with headers in row 3, ignoring spacer rows and column A', () => {
    const issues: DataIssue[] = [];
    const records = parseBattingSheet(syntheticTexts().batting, issues);
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ row: 5, player: 'Alex Example' });
    expect(records[0].runs).toMatchObject({ kind: 'value', value: 10 });
    expect(issues).toEqual([]);
  });

  it('never treats header or blank rows as records', () => {
    const issues: DataIssue[] = [];
    const records = parseBattingSheet(syntheticTexts().batting, issues);
    expect(records.map((r) => r.player)).not.toContain('Player');
  });

  it('rejects a sheet whose documented header has moved', () => {
    const texts = syntheticTexts();
    const moved = sheetCsv({ ...headerCells(BATTING_LAYOUT), B3: 'Name' });
    expect(() => parseBattingSheet(moved, [])).toThrow(SheetFormatError);
    expect(() => parseBattingSheet(texts.batting, [])).not.toThrow();
  });

  it('accepts a leading byte-order mark', () => {
    const records = parseBowlingSheet('\uFEFF' + syntheticTexts().bowling, []);
    expect(records).toHaveLength(1);
  });
});

describe('batting values', () => {
  it('keeps blank, dash and zero distinct', () => {
    const csv = sheetCsv({
      ...headerCells(BATTING_LAYOUT),
      ...rowCells(5, { B: 'Blank Ave', C: '2', D: '2', E: '0', H: '' }),
      ...rowCells(6, { B: 'Dash Ave', C: '1', D: '1', E: '0', H: '-' }),
      ...rowCells(7, { B: 'Zero Ave', C: '1', D: '1', E: '0', H: '0' }),
    });
    const [blank, dash, zero] = parseBattingSheet(csv, []);
    expect(blank.average).toEqual({ kind: 'blank' });
    expect(dash.average).toEqual({ kind: 'dash' });
    expect(zero.average).toMatchObject({ kind: 'value', value: 0 });
    expect(zero.runs).toMatchObject({ kind: 'value', value: 0 });
  });

  it('reports invalid cells as issues without dropping the player', () => {
    const issues: DataIssue[] = [];
    const csv = sheetCsv({
      ...headerCells(BATTING_LAYOUT),
      ...rowCells(5, { B: 'Bad Cell', C: '2', D: '2', E: 'lots', H: '5.5' }),
    });
    const [record] = parseBattingSheet(csv, issues);
    expect(record.player).toBe('Bad Cell');
    expect(record.runs.kind).toBe('invalid');
    expect(issues.map((i) => i.column)).toContain('E');
  });

  it('skips statistics rows with no player name, with an issue', () => {
    const issues: DataIssue[] = [];
    const csv = sheetCsv({
      ...headerCells(BATTING_LAYOUT),
      ...rowCells(5, { C: '2', D: '2', E: '10' }),
    });
    expect(parseBattingSheet(csv, issues)).toEqual([]);
    expect(issues).toHaveLength(1);
  });

  it('shows photos only for valid http(s) URLs', () => {
    expect(parsePhotoUrl('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
    expect(parsePhotoUrl('')).toBeNull();
    expect(parsePhotoUrl('javascript:alert(1)')).toBeNull();
    expect(parsePhotoUrl('not a url')).toBeNull();
  });
});

describe('bowling values', () => {
  it('reads overs notation into balls for calculations', () => {
    const csv = sheetCsv({
      ...headerCells(BOWLING_LAYOUT),
      ...rowCells(4, { B: 'Overs Example', C: '1', D: '1', E: '1', F: '38', G: '6.2', H: '20', I: '3.16', J: '20.00', K: '38.00' }),
    });
    const [record] = parseBowlingSheet(csv, []);
    expect(record.overs).toMatchObject({ kind: 'value', value: 38, text: '6.2' });
    expect(record.balls).toMatchObject({ kind: 'value', value: 38 });
  });

  it('shows a dash, not 0.00, for a bowler with no wickets', () => {
    const csv = sheetCsv({
      ...headerCells(BOWLING_LAYOUT),
      ...rowCells(4, { B: 'No Wickets', C: '1', D: '1', E: '0', F: '12', G: '2', H: '18', I: '9.00', J: '-', K: '-' }),
    });
    const [record] = parseBowlingSheet(csv, []);
    expect(record.wickets).toMatchObject({ kind: 'value', value: 0 });
    expect(record.average).toEqual({ kind: 'dash' });
    expect(record.strikeRate).toEqual({ kind: 'dash' });
  });

  it('flags an invalid overs value', () => {
    const issues: DataIssue[] = [];
    const csv = sheetCsv({
      ...headerCells(BOWLING_LAYOUT),
      ...rowCells(4, { B: 'Bad Overs', G: '6.7' }),
    });
    const [record] = parseBowlingSheet(csv, issues);
    expect(record.overs.kind).toBe('invalid');
    expect(issues[0]).toMatchObject({ sheet: 'bowling', column: 'G' });
  });
});

describe('MatchHistory', () => {
  it('maps results, scores and overs', () => {
    const [match] = parseMatchesSheet(syntheticTexts().matches, []);
    expect(match.date).toBe('2026-01-10');
    expect(match.opponent).toBe('Synthetic Opponent');
    expect(match.result).toMatchObject({ kind: 'value', value: 'WIN' });
    expect(match.score.runs).toMatchObject({ kind: 'value', value: 60 });
    expect(match.score.wickets).toMatchObject({ kind: 'value', value: 3 });
    expect(match.overs).toMatchObject({ kind: 'value', value: 60 });
    expect(match.opponentOvers).toMatchObject({ kind: 'value', value: 56, text: '9.2' });
  });

  it('never reads the Notes column J, even when it contains text', () => {
    const texts = syntheticTexts();
    const [match] = parseMatchesSheet(texts.matches, []);
    expect(JSON.stringify(match)).not.toContain('NOTES-MUST-NOT-APPEAR');
    expect(Object.keys(match)).not.toContain('notes');
    expect(MATCHES_LAYOUT.columns.map((c) => c.letter)).not.toContain('J');
  });

  it('ignores Notes even when its header is renamed or missing', () => {
    const csv = sheetCsv({
      ...headerCells(MATCHES_LAYOUT),
      J2: 'Anything at all',
      ...rowCells(4, { C: '2026-01-10', D: 'Opp', E: 'LOST', F: '40/10', G: '9.5', H: '41/2', I: '8.0', J: 'Home' }),
    });
    const [match] = parseMatchesSheet(csv, []);
    expect(match.result).toMatchObject({ kind: 'value', value: 'LOSS' });
  });

  it('rejects invalid dates but keeps the match', () => {
    const issues: DataIssue[] = [];
    const csv = sheetCsv({
      ...headerCells(MATCHES_LAYOUT),
      ...rowCells(4, { C: '2026-02-30', D: 'Opp', E: 'WON', F: '60/3', G: '10', H: '50/9', I: '10' }),
    });
    const [match] = parseMatchesSheet(csv, issues);
    expect(match.date).toBeNull();
    expect(match.result.kind).toBe('value');
    expect(issues[0]).toMatchObject({ sheet: 'matches', column: 'C' });
  });

  it('flags an unknown result instead of inferring one from the scores', () => {
    const issues: DataIssue[] = [];
    const csv = sheetCsv({
      ...headerCells(MATCHES_LAYOUT),
      ...rowCells(4, { C: '2026-01-10', D: 'Opp', E: 'WON?', F: '60/3', G: '10', H: '50/9', I: '10' }),
    });
    const [match] = parseMatchesSheet(csv, issues);
    expect(match.result.kind).toBe('invalid');
    expect(issues.some((i) => i.column === 'E')).toBe(true);
  });

  it('accepts future result values only when they are mapped', () => {
    const csv = sheetCsv({
      ...headerCells(MATCHES_LAYOUT),
      ...rowCells(4, { C: '2026-01-10', D: 'Opp', E: 'TIED', F: '50/9', G: '10', H: '50/8', I: '10' }),
    });
    expect(parseMatchesSheet(csv, [])[0].result).toMatchObject({ value: 'TIE' });
  });
});

describe('dates', () => {
  it('accepts only real YYYY-MM-DD dates', () => {
    expect(parseIsoDate('2026-01-10')).toBe('2026-01-10');
    expect(parseIsoDate('10/01/2026')).toBeNull();
    expect(parseIsoDate('2026-13-01')).toBeNull();
    expect(parseIsoDate('2026-02-29')).toBeNull(); // 2026 is not a leap year
  });
});

describe('parseSeasonDataset', () => {
  it('builds a full dataset from three sources', () => {
    const dataset = parseSeasonDataset('2026-27', syntheticTexts(), '2026-12-27T21:40:00.000Z');
    expect(dataset.seasonId).toBe('2026-27');
    expect(dataset.batting).toHaveLength(1);
    expect(dataset.bowling).toHaveLength(1);
    expect(dataset.matches).toHaveLength(1);
    expect(dataset.issues).toEqual([]);
    expect(dataset.loadedAt).toBe('2026-12-27T21:40:00.000Z');
  });
});

describe('header aliases used by the real spreadsheets', () => {
  it('accepts "Photo" as the batting photo column', () => {
    const csv = sheetCsv({
      ...headerCells(BATTING_LAYOUT),
      O3: 'Photo',
      ...rowCells(5, { B: 'Alias Photo', C: '1', D: '1', E: '5', O: 'https://example.com/p.jpg' }),
    });
    const [record] = parseBattingSheet(csv, []);
    expect(record.photoUrl).toBe('https://example.com/p.jpg');
  });

  it('accepts "Runs" as the bowling runs-conceded column', () => {
    const csv = sheetCsv({
      ...headerCells(BOWLING_LAYOUT),
      H2: 'Runs',
      ...rowCells(4, { B: 'Alias Runs', C: '1', D: '1', E: '1', F: '6', G: '1', H: '7' }),
    });
    const [record] = parseBowlingSheet(csv, []);
    expect(record.runsConceded).toMatchObject({ kind: 'value', value: 7 });
  });

  it('still rejects a header that matches neither the label nor an alias', () => {
    const csv = sheetCsv({ ...headerCells(BOWLING_LAYOUT), H2: 'Conceded' });
    expect(() => parseBowlingSheet(csv, [])).toThrow(SheetFormatError);
  });
});
