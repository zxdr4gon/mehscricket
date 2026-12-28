import { DEFAULT_SEASON_ID, isConfiguredSeason } from '../config/seasons';

export type Theme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'cricket-stats.theme';
export const SEASON_STORAGE_KEY = 'cricket-stats.season';

/** Dark is the default; anything other than an explicit "light" falls back to dark. */
export function parseTheme(value: string | null): Theme {
  return value === 'light' ? 'light' : 'dark';
}

/** Unknown or removed seasons fall back to the default (latest) season. */
export function parseSeason(value: string | null): string {
  return value !== null && isConfiguredSeason(value) ? value : DEFAULT_SEASON_ID;
}
