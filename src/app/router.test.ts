import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, normalizePath } from './router';

describe('routing', () => {
  it('normalises trailing slashes and the root path', () => {
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('')).toBe('/');
    expect(normalizePath('/batting/')).toBe('/batting');
    expect(normalizePath('/players//')).toBe('/players');
  });

  it('lists the five primary pages in the approved order', () => {
    expect(NAV_ITEMS.map((item) => item.label)).toEqual([
      'Home',
      'Batting',
      'Bowling',
      'Matches',
      'Players',
    ]);
  });
});
