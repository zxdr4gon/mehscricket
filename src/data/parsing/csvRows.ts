import Papa from 'papaparse';
import { columnIndex, type SheetLayout } from './layouts';

/** Parses CSV text into rows of cells. Row 1 is index 0. */
export function parseCsvRows(text: string): string[][] {
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const result = Papa.parse<string[]>(withoutBom, { header: false, skipEmptyLines: false });
  return result.data;
}

/** Cell text by 1-based row number and column letter. Missing cells are ''. */
export function cellAt(rows: string[][], rowNumber: number, letter: string): string {
  const row = rows[rowNumber - 1];
  if (!row) return '';
  return row[columnIndex(letter)] ?? '';
}

export function normalizeLabel(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

export class SheetFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SheetFormatError';
  }
}

/** Throws SheetFormatError if any documented header is missing or moved. */
export function validateHeaders(rows: string[][], layout: SheetLayout, sheetName: string): void {
  for (const column of layout.columns) {
    const found = cellAt(rows, layout.headerRow, column.letter);
    const accepted = [column.label, ...(column.aliases ?? [])].map(normalizeLabel);
    if (!accepted.includes(normalizeLabel(found))) {
      throw new SheetFormatError(
        `${sheetName}: expected "${column.label}" in ${column.letter}${layout.headerRow}, found "${found.trim()}"`,
      );
    }
  }
}

/** Reads the documented columns of one row, keyed by field name. Column J of MatchHistory is never read. */
export function readRow(
  rows: string[][],
  rowNumber: number,
  layout: SheetLayout,
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const column of layout.columns) {
    values[column.field] = cellAt(rows, rowNumber, column.letter);
  }
  return values;
}

export function isBlankRow(values: Record<string, string>): boolean {
  return Object.values(values).every((value) => value.trim() === '');
}

/** Collapses internal whitespace but keeps the name otherwise unchanged. */
export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}
