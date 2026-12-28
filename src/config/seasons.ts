/**
 * Central season configuration (the only place published CSV URLs live).
 *
 * Each configured season maps to exactly three published Google Sheets CSV tabs:
 * batting, bowling and matches (MatchHistory). See docs/07-data-architecture-and-google-sheets.md.
 *
 * Entries are ordered newest first. The first entry is the default season.
 * To add a season: publish its three tabs as CSVs and add one entry here.
 */

export interface SeasonSources {
  readonly batting: string;
  readonly bowling: string;
  readonly matches: string;
}

export interface SeasonConfig {
  readonly id: string;
  readonly label: string;
  readonly sources: SeasonSources;
}

export const SEASONS: readonly SeasonConfig[] = [
  {
    id: '2026-27',
    label: '2026-27',
    sources: {
      batting:
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vQXsO-A29-HMU5T5v3lW6v474irClAhDXXE3NcXXkJm4r77z0lQJiG2xEoLR9kZJmreiIwXGNxfFR58/pub?gid=960895682&single=true&output=csv',
      bowling:
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vQXsO-A29-HMU5T5v3lW6v474irClAhDXXE3NcXXkJm4r77z0lQJiG2xEoLR9kZJmreiIwXGNxfFR58/pub?gid=1022493287&single=true&output=csv',
      matches:
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vQXsO-A29-HMU5T5v3lW6v474irClAhDXXE3NcXXkJm4r77z0lQJiG2xEoLR9kZJmreiIwXGNxfFR58/pub?gid=1521760675&single=true&output=csv',
    },
  },
  {
    id: '2025-26',
    label: '2025-26',
    sources: {
      batting:
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vQXsO-A29-HMU5T5v3lW6v474irClAhDXXE3NcXXkJm4r77z0lQJiG2xEoLR9kZJmreiIwXGNxfFR58/pub?gid=1041989768&single=true&output=csv',
      bowling:
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vQXsO-A29-HMU5T5v3lW6v474irClAhDXXE3NcXXkJm4r77z0lQJiG2xEoLR9kZJmreiIwXGNxfFR58/pub?gid=1051296080&single=true&output=csv',
      matches:
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vQXsO-A29-HMU5T5v3lW6v474irClAhDXXE3NcXXkJm4r77z0lQJiG2xEoLR9kZJmreiIwXGNxfFR58/pub?gid=226347194&single=true&output=csv',
    },
  },
];

export const DEFAULT_SEASON_ID: string = SEASONS[0].id;

export function isConfiguredSeason(id: string): boolean {
  return SEASONS.some((season) => season.id === id);
}
