import { describe, expect, it } from 'vitest';
import { DEFAULT_SEASON_ID, SEASONS, isConfiguredSeason } from './seasons';

describe('season configuration', () => {
  it('defaults to the latest configured season (first entry)', () => {
    expect(DEFAULT_SEASON_ID).toBe('2026-27');
    expect(SEASONS[0].id).toBe(DEFAULT_SEASON_ID);
  });

  it('lists the two configured seasons, newest first', () => {
    expect(SEASONS.map((season) => season.id)).toEqual(['2026-27', '2025-26']);
  });

  it('maps every season to three published Google Sheets CSV sources', () => {
    for (const season of SEASONS) {
      for (const url of Object.values(season.sources)) {
        const parsed = new URL(url);
        expect(parsed.protocol).toBe('https:');
        expect(parsed.hostname).toBe('docs.google.com');
        expect(parsed.searchParams.get('output')).toBe('csv');
      }
    }
  });

  it('uses a distinct URL for each tab', () => {
    const urls = SEASONS.flatMap((season) => Object.values(season.sources));
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('recognises only configured season ids', () => {
    expect(isConfiguredSeason('2025-26')).toBe(true);
    expect(isConfiguredSeason('2010-11')).toBe(false);
    expect(isConfiguredSeason('')).toBe(false);
  });
});
