/**
 * Chart data preparation for the Batting and Bowling pages. Only valid values are plotted
 * (docs/06); a chart with too few points shows an explanation instead (see MIN_CHART_POINTS).
 */

export const MIN_CHART_POINTS = 2;

export interface Bucket {
  label: string;
  min: number;
  max: number;
}

export interface BucketCount {
  label: string;
  count: number;
}

export interface ScatterPoint {
  player: string;
  x: number;
  y: number;
}

export const RUNS_BUCKETS: readonly Bucket[] = [
  { label: '0–9', min: 0, max: 9 },
  { label: '10–24', min: 10, max: 24 },
  { label: '25–49', min: 25, max: 49 },
  { label: '50–99', min: 50, max: 99 },
  { label: '100+', min: 100, max: Number.POSITIVE_INFINITY },
];

export const WICKET_BUCKETS: readonly Bucket[] = [
  { label: '0', min: 0, max: 0 },
  { label: '1', min: 1, max: 1 },
  { label: '2', min: 2, max: 2 },
  { label: '3–4', min: 3, max: 4 },
  { label: '5–9', min: 5, max: 9 },
  { label: '10+', min: 10, max: Number.POSITIVE_INFINITY },
];

/** Counts how many values fall in each bucket. Every bucket is returned, even at zero. */
export function distribution(values: number[], buckets: readonly Bucket[]): BucketCount[] {
  return buckets.map((bucket) => ({
    label: bucket.label,
    count: values.filter((v) => v >= bucket.min && v <= bucket.max).length,
  }));
}

/** Points where both values are valid numbers. Rows with a missing value are skipped. */
export function scatterPoints<T extends { player: string }>(
  rows: T[],
  x: (row: T) => number | null,
  y: (row: T) => number | null,
): ScatterPoint[] {
  const points: ScatterPoint[] = [];
  for (const row of rows) {
    const xv = x(row);
    const yv = y(row);
    if (xv !== null && yv !== null) points.push({ player: row.player, x: xv, y: yv });
  }
  return points;
}

export function hasEnoughPoints(count: number): boolean {
  return count >= MIN_CHART_POINTS;
}
