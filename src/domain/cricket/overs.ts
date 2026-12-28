import { parseMissing, type ParsedValue } from './values';

/**
 * Cricket overs notation: "6.2" = 6 overs and 2 balls (38 balls), NOT 6.2 decimal overs.
 * A parsed value's `value` is the total number of legal balls; `text` is the source notation.
 * A balls digit of 6 or more is invalid and is never normalised silently.
 */
const OVERS_PATTERN = /^(\d+)(?:\.(\d))?$/;

export function parseOvers(raw: string): ParsedValue<number> {
  const missing = parseMissing<number>(raw);
  if (missing) return missing;
  const text = raw.trim();
  const match = OVERS_PATTERN.exec(text);
  if (!match) return { kind: 'invalid', raw: text };
  const overs = Number(match[1]);
  const balls = match[2] === undefined ? 0 : Number(match[2]);
  if (balls > 5) return { kind: 'invalid', raw: text };
  return { kind: 'value', value: overs * 6 + balls, text };
}

/** Converts a ball count back to cricket notation, e.g. 38 -> "6.2", 60 -> "10". */
export function ballsToOvers(totalBalls: number): string {
  const overs = Math.floor(totalBalls / 6);
  const remainder = totalBalls % 6;
  return remainder === 0 ? String(overs) : `${overs}.${remainder}`;
}
