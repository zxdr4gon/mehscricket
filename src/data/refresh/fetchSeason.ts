import type { SeasonSources } from '../../config/seasons';
import type { SourceTexts } from '../types';

const REQUEST_TIMEOUT_MS = 15_000;

export async function fetchText(url: string): Promise<string> {
  const signal =
    typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      : undefined;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.text();
}

/** Downloads the three CSVs for a season in parallel. */
export async function loadSeasonTexts(sources: SeasonSources): Promise<SourceTexts> {
  const [batting, bowling, matches] = await Promise.all([
    fetchText(sources.batting),
    fetchText(sources.bowling),
    fetchText(sources.matches),
  ]);
  return { batting, bowling, matches };
}
