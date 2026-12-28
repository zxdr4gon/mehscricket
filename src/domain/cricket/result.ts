import { parseMissing, type ParsedValue } from './values';

export type MatchResult = 'WIN' | 'LOSS' | 'TIE' | 'NO RESULT';

/** Maps the authoritative spreadsheet Result field. Never inferred from scores. */
const RESULT_MAP = new Map<string, MatchResult>([
  ['WON', 'WIN'],
  ['LOST', 'LOSS'],
  ['TIED', 'TIE'],
  ['NO RESULT', 'NO RESULT'],
]);

export function mapMatchResult(raw: string): ParsedValue<MatchResult> {
  const missing = parseMissing<MatchResult>(raw);
  if (missing) return missing;
  const text = raw.trim();
  const mapped = RESULT_MAP.get(text.toUpperCase().replace(/\s+/g, ' '));
  return mapped ? { kind: 'value', value: mapped, text } : { kind: 'invalid', raw: text };
}
