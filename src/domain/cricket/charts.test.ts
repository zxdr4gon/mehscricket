import { describe, expect, it } from 'vitest';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import { parseBattingSheet, parseBowlingSheet } from '../../data/parsing/parseSeason';
import { measureOf } from './stats';
import {
  MIN_CHART_POINTS,
  RUNS_BUCKETS,
  WICKET_BUCKETS,
  distribution,
  hasEnoughPoints,
  scatterPoints,
} from './charts';

describe('distribution', () => {
  it('counts every bucket, including empty ones', () => {
    const counts = distribution([0, 9, 10, 50, 150], RUNS_BUCKETS);
    expect(counts).toEqual([
      { label: '0–9', count: 2 },
      { label: '10–24', count: 1 },
      { label: '25–49', count: 0 },
      { label: '50–99', count: 1 },
      { label: '100+', count: 1 },
    ]);
  });

  it('puts 0 wickets in its own bucket and 10+ together', () => {
    const counts = distribution([0, 1, 2, 3, 4, 5, 9, 10, 40], WICKET_BUCKETS);
    expect(counts.map((c) => c.count)).toEqual([1, 1, 1, 2, 2, 2]); // 10 and 40 both fall in 10+
  });

  it('2026-27 runs distribution: 67 in 50–99, three in 25–49', () => {
    const runs = parseBattingSheet(batting2627, []).map((r) => measureOf(r.runs)?.value ?? 0);
    expect(distribution(runs, RUNS_BUCKETS).map((c) => c.count)).toEqual([0, 0, 3, 1, 0]);
  });

  it('2025-26 wickets distribution from real bowling rows', () => {
    // Wickets: 6,6,2,3,5,8,0 valid (Anas, Kris, Rishi blank). Buckets 0,1,2,3-4,5-9,10+.
    const wickets = parseBowlingSheet(bowling2526, []).map((r) => measureOf(r.wickets)?.value ?? null);
    const values = wickets.filter((v): v is number => v !== null);
    expect(values).toHaveLength(7);
    // 0:Zayed, 2:Jonah, 3-4:Sameer, 5-9:Aakif, Abdul, Zaid, Zain (6,6,5,8), 10+:none
    expect(distribution(values, WICKET_BUCKETS).map((c) => c.count)).toEqual([1, 0, 1, 1, 4, 0]);
  });
});

describe('scatterPoints', () => {
  it('skips rows with any missing value', () => {
    const rows = [
      { player: 'A', x: 1, y: 2 },
      { player: 'B', x: null as number | null, y: 2 },
      { player: 'C', x: 3, y: null as number | null },
    ];
    expect(scatterPoints(rows, (r) => r.x, (r) => r.y)).toEqual([{ player: 'A', x: 1, y: 2 }]);
  });

  it('2026-27 runs vs strike rate uses spreadsheet strike rates', () => {
    const rows = parseBattingSheet(batting2627, []);
    const points = scatterPoints(
      rows,
      (r) => measureOf(r.runs)?.value ?? null,
      (r) => measureOf(r.strikeRate)?.value ?? null,
    );
    expect(points).toEqual([
      { player: 'Zain', x: 67, y: 155.81 },
      { player: 'Zaiduddin', x: 45, y: 140.63 },
      { player: 'Sameer', x: 34, y: 106.25 },
      { player: 'Anas', x: 34, y: 103.03 },
    ]);
  });
});

describe('hasEnoughPoints', () => {
  it('needs the configured minimum number of points', () => {
    expect(MIN_CHART_POINTS).toBe(2);
    expect(hasEnoughPoints(1)).toBe(false);
    expect(hasEnoughPoints(2)).toBe(true);
    expect(hasEnoughPoints(0)).toBe(false);
  });
});
