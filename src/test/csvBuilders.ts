import { BATTING_LAYOUT, BOWLING_LAYOUT, MATCHES_LAYOUT, type SheetLayout } from '../data/parsing/layouts';
import type { SourceTexts } from '../data/types';

/**
 * Test helpers that build CSV text laid out exactly like the published sheets.
 * Cells are addressed by spreadsheet reference, e.g. { B3: 'Player', B5: 'A Example' }.
 * NOTE: the values used in tests are SYNTHETIC, for testing mechanics only.
 * Real-data fixture tests use the actual published CSVs (see docs/11).
 */

const COLUMN_COUNT = 16; // A..P

function csvField(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function sheetCsv(cells: Record<string, string>): string {
  const grid: string[][] = [];
  for (const [ref, value] of Object.entries(cells)) {
    const match = /^([A-Z])(\d+)$/.exec(ref);
    if (!match) throw new Error(`Bad cell reference ${ref}`);
    const row = Number(match[2]) - 1;
    const column = match[1].charCodeAt(0) - 'A'.charCodeAt(0);
    grid[row] ??= [];
    grid[row][column] = value;
  }
  const lines: string[] = [];
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r] ?? [];
    const fields: string[] = [];
    for (let c = 0; c < COLUMN_COUNT; c++) fields.push(csvField(row[c] ?? ''));
    lines.push(fields.join(','));
  }
  return lines.join('\n');
}

/** Header cells for a layout, e.g. { B3: 'Player', C3: 'Matches', ... }. */
export function headerCells(layout: SheetLayout): Record<string, string> {
  const cells: Record<string, string> = {};
  for (const column of layout.columns) {
    cells[`${column.letter}${layout.headerRow}`] = column.label;
  }
  return cells;
}

/** Cells for one data row, from a map of column letter to value. */
export function rowCells(row: number, values: Record<string, string>): Record<string, string> {
  const cells: Record<string, string> = {};
  for (const [letter, value] of Object.entries(values)) {
    cells[`${letter}${row}`] = value;
  }
  return cells;
}

const BATTING_ROW = { C: '1', D: '1', E: '10', F: '12', G: '83.33', H: '10.00', I: '0', J: '1', K: '', L: '', M: '10', N: '0', O: '' };
const BOWLING_ROW = { C: '1', D: '1', E: '1', F: '8', G: '1.2', H: '9', I: '6.75', J: '9.00', K: '8.00' };
const MATCH_ROW = { C: '2026-01-10', D: 'Synthetic Opponent', E: 'WON', F: '60/3', G: '10', H: '54/9', I: '9.2', J: 'NOTES-MUST-NOT-APPEAR' };

export function syntheticTexts(): SourceTexts {
  return {
    batting: sheetCsv({
      ...headerCells(BATTING_LAYOUT),
      ...rowCells(BATTING_LAYOUT.dataStartRow, { B: 'Alex Example', ...BATTING_ROW }),
    }),
    bowling: sheetCsv({
      ...headerCells(BOWLING_LAYOUT),
      ...rowCells(BOWLING_LAYOUT.dataStartRow, { B: 'Alex Example', ...BOWLING_ROW }),
    }),
    matches: sheetCsv({
      ...headerCells(MATCHES_LAYOUT),
      ...rowCells(MATCHES_LAYOUT.dataStartRow, MATCH_ROW),
    }),
  };
}
