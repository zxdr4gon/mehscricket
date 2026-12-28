/**
 * A single spreadsheet cell after interpretation.
 * - value:   a valid number; `text` keeps the source notation for display.
 * - blank:   unavailable (empty cell).
 * - dash:    not applicable / unavailable ("-").
 * - invalid: malformed; never displayed as a number.
 * Blank, dash, zero and invalid are kept distinct (docs/06).
 */
export type ParsedValue<T> =
  | { kind: 'value'; value: T; text: string }
  | { kind: 'blank' }
  | { kind: 'dash' }
  | { kind: 'invalid'; raw: string };

/** Returns blank/dash for empty or "-" cells; null when the text needs further parsing. */
export function parseMissing<T>(raw: string): ParsedValue<T> | null {
  const text = raw.trim();
  if (text === '') return { kind: 'blank' };
  if (text === '-') return { kind: 'dash' };
  return null;
}

export function parseNumber(raw: string, kind: 'integer' | 'decimal'): ParsedValue<number> {
  const missing = parseMissing<number>(raw);
  if (missing) return missing;
  const text = raw.trim();
  const pattern = kind === 'integer' ? /^\d+$/ : /^\d+(\.\d+)?$/;
  if (!pattern.test(text)) return { kind: 'invalid', raw: text };
  const value = Number(text);
  if (!Number.isFinite(value)) return { kind: 'invalid', raw: text };
  return { kind: 'value', value, text };
}

/** Text shown to visitors: the source text for valid values, "-" otherwise. */
export function displayValue<T>(parsed: ParsedValue<T>): string {
  return parsed.kind === 'value' ? parsed.text : '-';
}

/** The number for a valid value, or null for blank, "-" and invalid cells. Never zero by default. */
export function valueOrNull<T>(parsed: ParsedValue<T>): T | null {
  return parsed.kind === 'value' ? parsed.value : null;
}
