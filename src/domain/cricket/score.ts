import { parseMissing, parseNumber, type ParsedValue } from './values';

export interface ScoreParts {
  /** Runs component of "60/3". */
  runs: ParsedValue<number>;
  /** Wickets component of "60/3". Cricket allows at most 10 wickets. */
  wickets: ParsedValue<number>;
  text: string;
}

/**
 * Parses a runs/wickets score such as "60/3".
 * Runs and wickets are parsed independently, so a malformed wickets part
 * does not discard a valid runs value.
 */
export function parseScore(raw: string): ScoreParts {
  const text = raw.trim();
  const missing = parseMissing<number>(text);
  if (missing) return { runs: missing, wickets: missing, text };

  const parts = text.split('/');
  if (parts.length !== 2) {
    const invalid: ParsedValue<number> = { kind: 'invalid', raw: text };
    return { runs: invalid, wickets: invalid, text };
  }

  // A part that is empty next to a separator ("60/", "/3") is malformed, not blank.
  const partValue = (part: string): ParsedValue<number> =>
    part.trim() === '' ? { kind: 'invalid', raw: text } : parseNumber(part, 'integer');

  const runs = partValue(parts[0]);
  const wicketsRaw = partValue(parts[1]);
  const wickets: ParsedValue<number> =
    wicketsRaw.kind === 'value' && wicketsRaw.value > 10
      ? { kind: 'invalid', raw: parts[1].trim() }
      : wicketsRaw;
  return { runs, wickets, text };
}
